import "dotenv/config";
import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/db.js";
import Application from "../src/models/Application.js";
import User from "../src/models/User.js";

function parseArguments(argumentsList) {
  const options = { apply: false, backupConfirmed: false, mappingPath: "" };
  for (const argument of argumentsList) {
    if (argument === "--apply") {
      options.apply = true;
    } else if (argument === "--backup-confirmed") {
      options.backupConfirmed = true;
    } else if (argument.startsWith("--mapping=")) {
      options.mappingPath = argument.slice("--mapping=".length);
    } else {
      throw new Error(`Unsupported argument: ${argument}`);
    }
  }

  if (!options.mappingPath) {
    throw new Error("Provide an explicit JSON mapping with --mapping=<path>");
  }
  if (options.apply && !options.backupConfirmed) {
    throw new Error("Applying ownership requires --backup-confirmed");
  }
  return options;
}

async function loadMappings(mappingPath) {
  const parsed = JSON.parse(await readFile(mappingPath, "utf8"));
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Mapping file must contain a non-empty JSON array");
  }

  const seenApplicationIds = new Set();
  for (const entry of parsed) {
    if (
      !entry ||
      typeof entry.applicationId !== "string" ||
      !mongoose.isValidObjectId(entry.applicationId) ||
      typeof entry.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(entry.email.trim())
    ) {
      throw new Error("Each mapping needs a valid applicationId and account email");
    }
    const applicationId = entry.applicationId.toLowerCase();
    if (seenApplicationIds.has(applicationId)) {
      throw new Error(`Duplicate application mapping: ${entry.applicationId}`);
    }
    seenApplicationIds.add(applicationId);
  }
  return parsed;
}

async function planAssignments(mappings) {
  const assignments = [];
  for (const entry of mappings) {
    const [application, user] = await Promise.all([
      Application.findOne({
        _id: entry.applicationId,
        user: { $in: [null] },
      }).select("_id"),
      User.findOne({ email: entry.email.trim().toLowerCase() }).select("_id email"),
    ]);

    if (!application) {
      throw new Error(
        `Application ${entry.applicationId} is missing, already assigned, or not eligible`,
      );
    }
    if (!user) {
      throw new Error(`No registered account exists for ${entry.email.trim().toLowerCase()}`);
    }
    assignments.push({
      applicationId: String(application._id),
      userId: String(user._id),
      email: user.email,
    });
  }
  return assignments;
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const mappings = await loadMappings(options.mappingPath);
  await connectDatabase();

  const assignments = await planAssignments(mappings);
  for (const assignment of assignments) {
    console.log(
      `${options.apply ? "Assign" : "Would assign"} ${assignment.applicationId} to ${assignment.email} (${assignment.userId})`,
    );
  }

  if (!options.apply) {
    console.log("Dry run only. No application ownership was changed.");
    return;
  }

  const result = await Application.bulkWrite(
    assignments.map((assignment) => ({
      updateOne: {
        filter: {
          _id: assignment.applicationId,
          user: { $in: [null] },
        },
        update: { $set: { user: assignment.userId } },
      },
    })),
    { ordered: true },
  );
  if (result.matchedCount !== assignments.length) {
    throw new Error(
      `Ownership changed for ${result.modifiedCount} of ${assignments.length} records; review the database before retrying`,
    );
  }
  console.log(`Assigned ${result.modifiedCount} application(s) using the explicit mapping.`);
}

main()
  .catch((error) => {
    console.error(`Legacy ownership migration failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
