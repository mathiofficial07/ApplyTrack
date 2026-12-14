import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";
import User from "../models/User.js";
import {
  CSRF_COOKIE,
  csrfCookieOptions,
  getJwtSecret,
  SESSION_COOKIE,
  SESSION_DURATION_MS,
  sessionCookieOptions,
} from "../config/auth.js";
import { httpError } from "../utils/httpError.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const allowedFields = {
  register: new Set(["fullName", "email", "password", "confirmPassword"]),
  login: new Set(["email", "password"]),
};
const dummyPasswordHash = bcrypt.hash(randomBytes(32).toString("base64url"), 12);

function requestBody(request, allowed) {
  const body = request.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw httpError(400, "Request body must be a JSON object");
  }

  const unexpected = Object.keys(body).filter((key) => !allowed.has(key));
  if (unexpected.length) {
    throw httpError(400, "Request contains unsupported fields", unexpected.map((field) => ({
      field,
      message: "This field is not accepted",
    })));
  }

  return body;
}

function normalizedEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function profile(user) {
  return {
    id: String(user._id),
    fullName: user.fullName,
    email: user.email,
  };
}

function setSession(response, user) {
  const token = jwt.sign(
    { sub: String(user._id) },
    getJwtSecret(),
    { algorithm: "HS256", expiresIn: "1h" },
  );
  response.cookie(SESSION_COOKIE, token, sessionCookieOptions());
}

function clearSession(response) {
  response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
  response.clearCookie(CSRF_COOKIE, csrfCookieOptions());
}

export async function register(request, response) {
  const body = requestBody(request, allowedFields.register);
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const email = normalizedEmail(body.email);
  const password = body.password;
  const errors = [];

  if (fullName.length < 2 || fullName.length > 100) {
    errors.push({ field: "fullName", message: "Full name must be between 2 and 100 characters" });
  }
  if (email.length > 254 || !emailPattern.test(email)) {
    errors.push({ field: "email", message: "Enter a valid email address" });
  }
  if (
    typeof password !== "string" ||
    password.length < 12 ||
    password.length > 128 ||
    Buffer.byteLength(password, "utf8") > 72 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    errors.push({
      field: "password",
      message: "Use 12–72 UTF-8 bytes with lowercase, uppercase, a number, and a symbol",
    });
  }
  if (body.confirmPassword !== password) {
    errors.push({ field: "confirmPassword", message: "Passwords do not match" });
  }
  if (errors.length) {
    throw httpError(400, "Validation failed", errors);
  }

  if (await User.findOne({ email }).lean()) {
    throw httpError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await User.create({ fullName, email, passwordHash });
  } catch (error) {
    if (error?.code === 11000 && error.keyPattern?.email) {
      throw httpError(409, "An account with this email already exists");
    }
    throw error;
  }

  setSession(response, user);
  response.status(201).json({ user: profile(user) });
}

export async function login(request, response) {
  const body = requestBody(request, allowedFields.login);
  const email = normalizedEmail(body.email);
  const password = body.password;
  const errors = [];

  if (email.length > 254 || !emailPattern.test(email)) {
    errors.push({ field: "email", message: "Enter a valid email address" });
  }
  if (typeof password !== "string" || password.length === 0 || password.length > 128) {
    errors.push({ field: "password", message: "Password is required" });
  }
  if (errors.length) {
    throw httpError(400, "Validation failed", errors);
  }

  const user = await User.findOne({ email }).select("+passwordHash");
  const passwordHash = user?.passwordHash || await dummyPasswordHash;
  const passwordMatches = await bcrypt.compare(password, passwordHash);
  if (!user || !passwordMatches) {
    throw httpError(401, "Email or password is incorrect");
  }

  setSession(response, user);
  response.status(200).json({ user: profile(user) });
}

export async function getCurrentUser(request, response) {
  const user = await User.findById(request.user.id).select("_id fullName email");
  if (!user) {
    clearSession(response);
    throw httpError(401, "Authentication required");
  }

  response.status(200).json({ user: profile(user) });
}

export function logout(_request, response) {
  clearSession(response);
  response.status(200).json({ message: "Logged out successfully" });
}
