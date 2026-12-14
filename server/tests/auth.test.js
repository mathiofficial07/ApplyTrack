import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import test from "node:test";
import request from "supertest";
import { createApp } from "../src/app.js";
import { getJwtSecret, SESSION_COOKIE } from "../src/config/auth.js";
import User from "../src/models/User.js";

process.env.JWT_SECRET ??= "test-only-secret-that-is-at-least-32-characters";

const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const userId = "64b64c7d5c4b2a0012345678";
const profile = {
  _id: userId,
  fullName: "Alex Example",
  email: "alex@example.com",
};
const validRegistration = {
  fullName: "Alex Example",
  email: "Alex@Example.com",
  password: "A-strong-password-2026",
  confirmPassword: "A-strong-password-2026",
};

test("JWT secret validation rejects missing or short values with setup guidance", () => {
  const originalSecret = process.env.JWT_SECRET;
  try {
    process.env.JWT_SECRET = "too-short";
    assert.throws(
      () => getJwtSecret(),
      /JWT_SECRET is missing or too short.*server\/\.env.*randomBytes/,
    );
    process.env.JWT_SECRET = "a".repeat(32);
    assert.equal(getJwtSecret(), "a".repeat(32));
  } finally {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  }
});

async function csrfToken(agent) {
  const response = await agent
    .get("/api/auth/csrf")
    .set("Origin", clientOrigin);
  assert.equal(response.status, 200);
  return response.body.csrfToken;
}

function postWithCsrf(agent, path, token) {
  return agent
    .post(path)
    .set("Origin", clientOrigin)
    .set("X-CSRF-Token", token);
}

test("GET /api/auth/csrf issues a readable token cookie", async () => {
  const response = await request(createApp())
    .get("/api/auth/csrf")
    .set("Origin", clientOrigin);

  assert.equal(response.status, 200);
  assert.equal(typeof response.body.csrfToken, "string");
  assert.ok(response.body.csrfToken.length >= 40);
  assert.ok(response.headers["set-cookie"].some((cookie) =>
    cookie.startsWith("applytrack_csrf=") && /SameSite=Lax/i.test(cookie),
  ));
});

test("POST /api/auth/register hashes the password and returns a safe profile", async (context) => {
  let createdUser;
  context.mock.method(User, "findOne", () => ({ lean: async () => null }));
  context.mock.method(User, "create", async (data) => {
    createdUser = data;
    return { ...profile, email: data.email };
  });

  const agent = request.agent(createApp());
  const token = await csrfToken(agent);
  const response = await postWithCsrf(agent, "/api/auth/register", token)
    .send(validRegistration);

  assert.equal(response.status, 201);
  assert.deepEqual(response.body.user, {
    id: userId,
    fullName: profile.fullName,
    email: "alex@example.com",
  });
  assert.equal(await bcrypt.compare(validRegistration.password, createdUser.passwordHash), true);
  assert.notEqual(createdUser.passwordHash, validRegistration.password);
  assert.equal(Object.hasOwn(response.body.user, "passwordHash"), false);
  assert.equal(Object.hasOwn(response.body, "token"), false);
  assert.ok(response.headers["set-cookie"].some((cookie) =>
    cookie.startsWith(`${SESSION_COOKIE}=`) && /HttpOnly/i.test(cookie),
  ));
});

test("POST /api/auth/register rejects invalid email and weak passwords", async () => {
  const agent = request.agent(createApp());
  const token = await csrfToken(agent);
  const response = await postWithCsrf(agent, "/api/auth/register", token)
    .send({
      ...validRegistration,
      email: "not-an-email",
      password: "weak",
      confirmPassword: "weak",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Validation failed");
  assert.ok(response.body.errors.some((error) => error.field === "email"));
  assert.ok(response.body.errors.some((error) => error.field === "password"));
});

test("POST /api/auth/register rejects passwords that exceed bcrypt's byte limit", async () => {
  const longUnicodePassword = `${"é".repeat(37)}A1!`;
  const agent = request.agent(createApp());
  const token = await csrfToken(agent);
  const response = await postWithCsrf(agent, "/api/auth/register", token)
    .send({
      ...validRegistration,
      password: longUnicodePassword,
      confirmPassword: longUnicodePassword,
    });

  assert.equal(response.status, 400);
  assert.ok(response.body.errors.some((error) => error.field === "password"));
});

test("POST /api/auth/register rejects duplicate email addresses", async (context) => {
  context.mock.method(User, "findOne", () => ({
    lean: async () => ({ _id: userId }),
  }));
  const agent = request.agent(createApp());
  const token = await csrfToken(agent);
  const response = await postWithCsrf(agent, "/api/auth/register", token)
    .send(validRegistration);

  assert.equal(response.status, 409);
  assert.equal(response.body.message, "An account with this email already exists");
});

test("POST /api/auth/login authenticates and GET /api/auth/me returns the current profile", async (context) => {
  const passwordHash = await bcrypt.hash(validRegistration.password, 4);
  context.mock.method(User, "findOne", () => ({
    select: async () => ({ ...profile, passwordHash }),
  }));
  context.mock.method(User, "findById", (id) => ({
    select: async () => (id === userId ? profile : null),
  }));

  const agent = request.agent(createApp());
  const token = await csrfToken(agent);
  const login = await postWithCsrf(agent, "/api/auth/login", token)
    .send({ email: " ALEX@EXAMPLE.COM ", password: validRegistration.password });

  assert.equal(login.status, 200);
  assert.deepEqual(login.body.user, {
    id: userId,
    fullName: profile.fullName,
    email: profile.email,
  });

  const currentUser = await agent.get("/api/auth/me");
  assert.equal(currentUser.status, 200);
  assert.deepEqual(currentUser.body.user, login.body.user);
});

test("POST /api/auth/login rejects incorrect credentials", async (context) => {
  const passwordHash = await bcrypt.hash(validRegistration.password, 4);
  context.mock.method(User, "findOne", () => ({
    select: async () => ({ ...profile, passwordHash }),
  }));

  const agent = request.agent(createApp());
  const token = await csrfToken(agent);
  const response = await postWithCsrf(agent, "/api/auth/login", token)
    .send({ email: profile.email, password: "not-the-password" });

  assert.equal(response.status, 401);
  assert.equal(response.body.message, "Email or password is incorrect");
});

test("POST /api/auth/login returns the same error for an unknown email", async (context) => {
  context.mock.method(User, "findOne", () => ({
    select: async () => null,
  }));
  const agent = request.agent(createApp());
  const token = await csrfToken(agent);
  const response = await postWithCsrf(agent, "/api/auth/login", token)
    .send({ email: "unknown@example.com", password: validRegistration.password });

  assert.equal(response.status, 401);
  assert.equal(response.body.message, "Email or password is incorrect");
});

test("auth endpoints reject missing or invalid CSRF tokens and disallowed origins", async () => {
  const agent = request.agent(createApp());
  const token = await csrfToken(agent);

  const missingToken = await agent
    .post("/api/auth/login")
    .set("Origin", clientOrigin)
    .send({ email: profile.email, password: "password" });
  const disallowedOrigin = await postWithCsrf(agent, "/api/auth/logout", token)
    .set("Origin", "https://untrusted.example");
  const invalidToken = await postWithCsrf(agent, "/api/auth/logout", "invalid");

  assert.equal(missingToken.status, 403);
  assert.equal(disallowedOrigin.status, 403);
  assert.equal(invalidToken.status, 403);
});

test("auth endpoints reject CSRF values with mismatched UTF-8 byte lengths", async () => {
  const response = await request(createApp())
    .post("/api/auth/logout")
    .set("Origin", clientOrigin)
    .set("Cookie", "applytrack_csrf=%C3%A9")
    .set("X-CSRF-Token", "a");

  assert.equal(response.status, 403);
  assert.equal(response.body.message, "CSRF token is missing or invalid");
});

test("GET /api/auth/me rejects missing and invalid sessions", async () => {
  const unauthenticated = await request(createApp()).get("/api/auth/me");
  const invalidToken = await request(createApp())
    .get("/api/auth/me")
    .set("Cookie", `${SESSION_COOKIE}=not-a-valid-token`);

  assert.equal(unauthenticated.status, 401);
  assert.equal(invalidToken.status, 401);
});

test("POST /api/auth/logout clears the session and CSRF cookies", async () => {
  const agent = request.agent(createApp());
  const token = await csrfToken(agent);
  const response = await postWithCsrf(agent, "/api/auth/logout", token);

  assert.equal(response.status, 200);
  assert.equal(response.body.message, "Logged out successfully");
  assert.ok(response.headers["set-cookie"].some((cookie) =>
    cookie.startsWith(`${SESSION_COOKIE}=`) && /Expires=Thu, 01 Jan 1970/i.test(cookie),
  ));
  assert.ok(response.headers["set-cookie"].some((cookie) =>
    cookie.startsWith("applytrack_csrf=") && /Expires=Thu, 01 Jan 1970/i.test(cookie),
  ));
});
