import mongoose from "mongoose";
import Application, { APPLICATION_STATUSES } from "../models/Application.js";
import { httpError } from "../utils/httpError.js";

const writableFields = [
  "companyName",
  "roleTitle",
  "jobUrl",
  "location",
  "status",
  "appliedDate",
  "interviewDate",
  "notes",
];

function requireObjectBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw httpError(400, "Request body must be a JSON object", [
      { field: "body", message: "Provide an object with application fields" },
    ]);
  }

  const unknownFields = Object.keys(body).filter(
    (field) => !writableFields.includes(field),
  );
  if (unknownFields.length) {
    throw httpError(
      400,
      "Request contains unsupported fields",
      unknownFields.map((field) => ({
        field,
        message: "This field cannot be changed",
      })),
    );
  }

  return body;
}

function parseIntegerQuery(value, name, fallback) {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw httpError(400, `${name} must be a positive integer`);
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw httpError(400, `${name} must be a positive integer`);
  }
  return parsed;
}

function requireValidId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw httpError(400, "Invalid application identifier");
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listApplications(request, response) {
  const page = parseIntegerQuery(request.query.page, "Page", 1);
  const limit = parseIntegerQuery(request.query.limit, "Limit", 10);
  const sort = request.query.sort || "newest";

  if (limit < 1 || limit > 100) {
    throw httpError(400, "Limit must be between 1 and 100");
  }
  if (!["newest", "oldest"].includes(sort)) {
    throw httpError(400, "Sort must be newest or oldest");
  }

  const query = { user: request.user.id };
  if (request.query.search) {
    if (typeof request.query.search !== "string") {
      throw httpError(400, "Search must be a single text value");
    }
    query.companyName = {
      $regex: escapeRegex(String(request.query.search).trim()),
      $options: "i",
    };
  }
  if (request.query.status) {
    if (!APPLICATION_STATUSES.includes(request.query.status)) {
      throw httpError(400, "Status must be a valid application status");
    }
    query.status = request.query.status;
  }

  const [data, total] = await Promise.all([
    Application.find(query)
      .sort(sort === "newest" ? { appliedDate: -1, updatedAt: -1 } : { appliedDate: 1, updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Application.countDocuments(query),
  ]);

  response.status(200).json({
    data,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
}

export async function getApplicationStats(request, response) {
  const userId = new mongoose.Types.ObjectId(request.user.id);
  const [rows, recent, upcomingInterviews] = await Promise.all([
    Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Application.find({ user: userId })
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),
    Application.find({
      user: userId,
      interviewDate: { $gte: new Date() },
    })
      .sort({ interviewDate: 1 })
      .limit(5)
      .lean(),
  ]);
  const counts = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, 0]),
  );

  for (const row of rows) {
    if (Object.hasOwn(counts, row._id)) counts[row._id] = row.count;
  }

  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  response.status(200).json({ total, statuses: counts, recent, upcomingInterviews });
}

export async function getApplication(request, response) {
  requireValidId(request.params.id);
  const application = await Application.findOne({
    _id: request.params.id,
    user: request.user.id,
  }).lean();

  if (!application) throw httpError(404, "Application not found");
  response.status(200).json({ data: application });
}

export async function createApplication(request, response) {
  const body = requireObjectBody(request.body);
  const application = await Application.create({
    ...body,
    user: request.user.id,
  });
  response.status(201).json({ data: application });
}

export async function updateApplication(request, response) {
  requireValidId(request.params.id);
  const body = requireObjectBody(request.body);

  const missingRequiredFields = ["companyName", "roleTitle", "appliedDate"]
    .filter((field) => {
      const value = body[field];
      return value === undefined || value === null || (typeof value === "string" && !value.trim());
    })
    .map((field) => ({
      field,
      message: `${field === "appliedDate" ? "Applied date" : field === "companyName" ? "Company name" : "Role title"} is required`,
    }));

  if (missingRequiredFields.length) {
    throw httpError(400, "Validation failed", missingRequiredFields);
  }

  const application = await Application.findOne({
    _id: request.params.id,
    user: request.user.id,
  });

  if (!application) throw httpError(404, "Application not found");

  for (const field of writableFields) {
    if (Object.hasOwn(body, field)) {
      application[field] = body[field];
    }
  }

  await application.save();
  response.status(200).json({ data: application });
}

export async function updateApplicationStatus(request, response) {
  requireValidId(request.params.id);
  const body = requireObjectBody(request.body);
  if (Object.keys(body).length !== 1 || !APPLICATION_STATUSES.includes(body.status)) {
    throw httpError(400, "Status must be a valid application status", [
      { field: "status", message: "Choose one of the supported application statuses" },
    ]);
  }

  const application = await Application.findOne({
    _id: request.params.id,
    user: request.user.id,
  });
  if (!application) throw httpError(404, "Application not found");

  application.status = body.status;
  await application.save();
  response.status(200).json({ data: application });
}

export async function deleteApplication(request, response) {
  requireValidId(request.params.id);
  const application = await Application.findOneAndDelete({
    _id: request.params.id,
    user: request.user.id,
  });

  if (!application) throw httpError(404, "Application not found");
  response.status(204).send();
}
