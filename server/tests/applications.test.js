import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../src/app.js";
import { CSRF_COOKIE, SESSION_COOKIE } from "../src/config/auth.js";
import Application from "../src/models/Application.js";

const validId = "64b64c7d5c4b2a0012345678";
const missingId = "64b64c7d5c4b2a0012345679";
const ownerId = "64b64c7d5c4b2a0012345680";
const otherOwnerId = "64b64c7d5c4b2a0012345681";
const csrfToken = "test-csrf-token-for-application-writes";
process.env.JWT_SECRET ??= "test-only-secret-that-is-at-least-32-characters";

const record = {
  _id: validId,
  user: ownerId,
  companyName: "Example Labs",
  roleTitle: "Software Developer Intern",
  jobUrl: "https://example.com/jobs/1",
  location: "Remote",
  status: "Applied",
  appliedDate: "2026-01-10T00:00:00.000Z",
  interviewDate: null,
  notes: "Initial application",
};

function authenticatedRequest(method, path, userId = ownerId) {
  const sessionToken = jwt.sign(
    { sub: userId },
    process.env.JWT_SECRET,
    { algorithm: "HS256", expiresIn: "1h" },
  );
  const call = request(createApp())
    [method](path)
    .set("Cookie", `${SESSION_COOKIE}=${sessionToken}; ${CSRF_COOKIE}=${csrfToken}`);

  if (method !== "get") {
    call.set("Origin", process.env.CLIENT_ORIGIN || "http://localhost:5173");
    call.set("X-CSRF-Token", csrfToken);
  }
  return call;
}

test("health endpoint reports API availability", async () => {
  const response = await request(createApp()).get("/api/health");

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: "ok" });
});

test("POST creates a valid application", async (context) => {
  context.mock.method(Application, "create", async (body) => {
    const application = new Application(body);
    await application.validate();
    application._id = validId;
    return application;
  });

  const response = await authenticatedRequest("post", "/api/applications")
    .send({
      companyName: "Example Labs",
      roleTitle: "Software Developer Intern",
      appliedDate: "2026-01-10",
      interviewDate: "2026-02-10",
      notes: "Prepare portfolio",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.data.companyName, "Example Labs");
  assert.equal(response.body.data.status, "Applied");
  assert.equal(response.body.data.interviewDate, "2026-02-10T00:00:00.000Z");
  assert.equal(response.body.data.notes, "Prepare portfolio");
  assert.equal(response.body.data.user, ownerId);
});

test("POST rejects missing and invalid fields", async (context) => {
  context.mock.method(Application, "create", async (body) => {
    const application = new Application(body);
    await application.validate();
    return application;
  });

  const response = await authenticatedRequest("post", "/api/applications")
    .send({ jobUrl: "ftp://example.com", notes: "x".repeat(2001) });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Validation failed");
  assert.ok(response.body.errors.some((item) => item.field === "companyName"));
  assert.ok(response.body.errors.some((item) => item.field === "roleTitle"));
  assert.ok(response.body.errors.some((item) => item.field === "appliedDate"));
});

test("POST rejects a non-object body and invalid interview date", async (context) => {
  context.mock.method(Application, "create", async (body) => {
    const application = new Application(body);
    await application.validate();
    return application;
  });

  const nonObject = await authenticatedRequest("post", "/api/applications")
    .send([]);
  const invalidDate = await authenticatedRequest("post", "/api/applications")
    .send({
      companyName: "Example Labs",
      roleTitle: "Developer",
      appliedDate: "2026-01-10",
      interviewDate: "not-a-date",
    });

  assert.equal(nonObject.status, 400);
  assert.equal(nonObject.body.message, "Request body must be a JSON object");
  assert.equal(invalidDate.status, 400);
  assert.ok(invalidDate.body.errors.some((item) => item.field === "interviewDate"));
});

test("GET returns filtered and paginated applications", async (context) => {
  let sortCriteria;
  const chain = {
    sort(criteria) {
      sortCriteria = criteria;
      return this;
    },
    skip() {
      return this;
    },
    limit() {
      return this;
    },
    async lean() {
      return [record];
    },
  };
  context.mock.method(Application, "find", (filter) => {
    assert.deepEqual(filter, {
      user: ownerId,
      companyName: { $regex: "Example", $options: "i" },
      status: "Applied",
    });
    return chain;
  });
  context.mock.method(Application, "countDocuments", async () => 1);

  const response = await authenticatedRequest("get", "/api/applications")
    .query({ search: "Example", status: "Applied", page: "1", limit: "10", sort: "newest" });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.length, 1);
  assert.deepEqual(response.body.pagination, {
    page: 1,
    limit: 10,
    total: 1,
    pages: 1,
  });
  assert.deepEqual(sortCriteria, { appliedDate: -1, updatedAt: -1 });
});

test("GET sorts applications by oldest application date when requested", async (context) => {
  let sortCriteria;
  const chain = {
    sort(criteria) {
      sortCriteria = criteria;
      return this;
    },
    skip() {
      return this;
    },
    limit() {
      return this;
    },
    lean: async () => [],
  };
  context.mock.method(Application, "find", () => chain);
  context.mock.method(Application, "countDocuments", async () => 0);

  const response = await authenticatedRequest("get", "/api/applications")
    .query({ sort: "oldest" });

  assert.equal(response.status, 200);
  assert.deepEqual(sortCriteria, { appliedDate: 1, updatedAt: -1 });
});

test("GET rejects malformed pagination values", async () => {
  const response = await authenticatedRequest("get", "/api/applications")
    .query({ page: "2pages" });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Page must be a positive integer");
});

test("GET rejects an invalid status filter", async () => {
  const response = await authenticatedRequest("get", "/api/applications")
    .query({ status: "Unknown" });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Status must be a valid application status");
});

test("GET rejects an invalid application date sort value", async () => {
  const response = await authenticatedRequest("get", "/api/applications")
    .query({ sort: "company" });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Sort must be newest or oldest");
});

test("GET stats includes every status", async (context) => {
  context.mock.method(Application, "aggregate", async (pipeline) => {
    assert.deepEqual(pipeline[0], {
      $match: { user: new mongoose.Types.ObjectId(ownerId) },
    });
    return [
      { _id: "Applied", count: 2 },
      { _id: "Selected", count: 1 },
    ];
  });
  context.mock.method(Application, "find", (filter) => {
    assert.equal(filter.user.toString(), ownerId);
    return {
      sort() {
        return this;
      },
      limit() {
        return this;
      },
      lean: async () => [],
    };
  });

  const response = await authenticatedRequest("get", "/api/applications/stats");

  assert.equal(response.status, 200);
  assert.equal(response.body.total, 3);
  assert.equal(response.body.statuses.Applied, 2);
  assert.equal(response.body.statuses.Rejected, 0);
  assert.deepEqual(response.body.recent, []);
  assert.deepEqual(response.body.upcomingInterviews, []);
});

test("GET returns one application or a 404", async (context) => {
  context.mock.method(Application, "findOne", (query) => ({
    lean: async () => (query._id === validId && query.user === ownerId ? record : null),
  }));

  const found = await authenticatedRequest("get", `/api/applications/${validId}`);
  const missing = await authenticatedRequest("get", `/api/applications/${missingId}`);

  assert.equal(found.status, 200);
  assert.equal(found.body.data.companyName, "Example Labs");
  assert.equal(missing.status, 404);
  assert.equal(missing.body.message, "Application not found");
});

test("GET rejects malformed identifiers", async () => {
  const response = await authenticatedRequest("get", "/api/applications/not-an-id");

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Invalid application identifier");
});

test("PUT updates editable fields", async (context) => {
  const document = {
    ...record,
    save: async function save() {
      await this.validate?.();
      return this;
    },
  };
  context.mock.method(Application, "findOne", async (query) => {
    assert.deepEqual(query, { _id: validId, user: ownerId });
    return document;
  });

  const response = await authenticatedRequest("put", `/api/applications/${validId}`)
    .send({
      companyName: "Example Labs",
      roleTitle: "Software Developer Intern",
      appliedDate: "2026-01-10",
      location: "Hybrid",
      status: "Shortlisted",
      notes: "Updated",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.location, "Hybrid");
  assert.equal(response.body.data.status, "Shortlisted");
});

test("PUT requires company, role, and applied date", async () => {
  const response = await authenticatedRequest("put", `/api/applications/${validId}`)
    .send({ location: "Hybrid" });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Validation failed");
  assert.ok(response.body.errors.some((item) => item.field === "companyName"));
  assert.ok(response.body.errors.some((item) => item.field === "roleTitle"));
  assert.ok(response.body.errors.some((item) => item.field === "appliedDate"));
});

test("PATCH updates status and rejects invalid status", async (context) => {
  const document = {
    ...record,
    save: async function save() {
      return this;
    },
  };
  context.mock.method(Application, "findOne", async () => document);

  const valid = await authenticatedRequest("patch", `/api/applications/${validId}/status`)
    .send({ status: "Interview" });
  const invalid = await authenticatedRequest("patch", `/api/applications/${validId}/status`)
    .send({ status: "Unknown" });

  assert.equal(valid.status, 200);
  assert.equal(valid.body.data.status, "Interview");
  assert.equal(invalid.status, 400);
});

test("PATCH rejects a missing request body", async () => {
  const response = await authenticatedRequest("patch", `/api/applications/${validId}/status`);

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Request body must be a JSON object");
});

test("DELETE removes an existing application", async (context) => {
  context.mock.method(Application, "findOneAndDelete", async (query) =>
    query._id === validId && query.user === ownerId ? record : null,
  );

  const deleted = await authenticatedRequest("delete", `/api/applications/${validId}`);
  const missing = await authenticatedRequest("delete", `/api/applications/${missingId}`);

  assert.equal(deleted.status, 204);
  assert.equal(missing.status, 404);
  assert.equal(missing.body.message, "Application not found");
});

test("application endpoints require a valid authenticated session", async () => {
  const list = await request(createApp()).get("/api/applications");
  const stats = await request(createApp()).get("/api/applications/stats");
  const create = await request(createApp())
    .post("/api/applications")
    .send({
      companyName: "Example Labs",
      roleTitle: "Developer",
      appliedDate: "2026-01-10",
    });

  assert.equal(list.status, 401);
  assert.equal(stats.status, 401);
  assert.equal(create.status, 401);
});

test("application ownership cannot be supplied or changed by request bodies", async () => {
  const create = await authenticatedRequest("post", "/api/applications")
    .send({
      companyName: "Example Labs",
      roleTitle: "Developer",
      appliedDate: "2026-01-10",
      user: otherOwnerId,
    });
  const update = await authenticatedRequest("put", `/api/applications/${validId}`)
    .send({
      companyName: "Example Labs",
      roleTitle: "Developer",
      appliedDate: "2026-01-10",
      user: otherOwnerId,
    });

  assert.equal(create.status, 400);
  assert.equal(update.status, 400);
  assert.ok(create.body.errors.some((error) => error.field === "user"));
  assert.ok(update.body.errors.some((error) => error.field === "user"));
});

test("list, search, filters, and pagination all include the token owner", async (context) => {
  const seenOwners = [];
  const chain = {
    sort() {
      return this;
    },
    skip() {
      return this;
    },
    limit() {
      return this;
    },
    async lean() {
      return [];
    },
  };
  context.mock.method(Application, "find", (filter) => {
    seenOwners.push(filter.user);
    assert.equal(filter.companyName.$regex, "Example");
    assert.equal(filter.status, "Interview");
    return chain;
  });
  context.mock.method(Application, "countDocuments", async () => 0);

  const ownerResponse = await authenticatedRequest("get", "/api/applications", ownerId)
    .query({ search: "Example", status: "Interview" });
  const otherOwnerResponse = await authenticatedRequest("get", "/api/applications", otherOwnerId)
    .query({ search: "Example", status: "Interview" });

  assert.equal(ownerResponse.status, 200);
  assert.equal(otherOwnerResponse.status, 200);
  assert.deepEqual(seenOwners, [ownerId, otherOwnerId]);
});

test("another user's application is concealed from get, update, status, and delete", async (context) => {
  const seenQueries = [];
  context.mock.method(Application, "findOne", (query) => {
    seenQueries.push(query);
    return {
      lean: async () => null,
      then(resolve, reject) {
        return Promise.resolve(null).then(resolve, reject);
      },
    };
  });
  context.mock.method(Application, "findOneAndDelete", async (query) => {
    seenQueries.push(query);
    return null;
  });

  const get = await authenticatedRequest("get", `/api/applications/${validId}`, ownerId);
  const update = await authenticatedRequest("put", `/api/applications/${validId}`, ownerId)
    .send({
      companyName: "Example Labs",
      roleTitle: "Developer",
      appliedDate: "2026-01-10",
    });
  const status = await authenticatedRequest("patch", `/api/applications/${validId}/status`, ownerId)
    .send({ status: "Interview" });
  const remove = await authenticatedRequest("delete", `/api/applications/${validId}`, ownerId);

  for (const response of [get, update, status, remove]) {
    assert.equal(response.status, 404);
    assert.equal(response.body.message, "Application not found");
  }
  assert.deepEqual(seenQueries, [
    { _id: validId, user: ownerId },
    { _id: validId, user: ownerId },
    { _id: validId, user: ownerId },
    { _id: validId, user: ownerId },
  ]);
});

test("dashboard statistics aggregate only the authenticated user's records", async (context) => {
  const seenOwners = [];
  context.mock.method(Application, "aggregate", async (pipeline) => {
    const owner = pipeline[0].$match.user.toString();
    seenOwners.push(owner);
    return [{ _id: "Applied", count: owner === ownerId ? 2 : 1 }];
  });
  context.mock.method(Application, "find", (filter) => ({
    sort() {
      return this;
    },
    limit() {
      return this;
    },
    lean: async () => {
      assert.ok(seenOwners.includes(filter.user.toString()));
      return [];
    },
  }));

  const ownerStats = await authenticatedRequest("get", "/api/applications/stats", ownerId);
  const otherOwnerStats = await authenticatedRequest("get", "/api/applications/stats", otherOwnerId);

  assert.equal(ownerStats.body.total, 2);
  assert.equal(otherOwnerStats.body.total, 1);
  assert.deepEqual(seenOwners, [ownerId, otherOwnerId]);
});
