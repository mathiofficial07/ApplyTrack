import mongoose from "mongoose";

const applicationStatuses = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Application owner is required"],
      index: true,
    },
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [120, "Company name cannot exceed 120 characters"],
    },
    roleTitle: {
      type: String,
      required: [true, "Role title is required"],
      trim: true,
      maxlength: [120, "Role title cannot exceed 120 characters"],
    },
    jobUrl: {
      type: String,
      trim: true,
      validate: {
        validator(value) {
          if (!value) return true;
          try {
            const url = new URL(value);
            return url.protocol === "http:" || url.protocol === "https:";
          } catch {
            return false;
          }
        },
        message: "Job URL must be a valid HTTP or HTTPS URL",
      },
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, "Location cannot exceed 120 characters"],
    },
    status: {
      type: String,
      enum: {
        values: applicationStatuses,
        message: "Status must be one of: Applied, Shortlisted, Interview, Selected, Rejected",
      },
      default: "Applied",
    },
    appliedDate: {
      type: Date,
      required: [true, "Applied date is required"],
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, "Notes cannot exceed 2000 characters"],
      default: "",
    },
  },
  { timestamps: true },
);

export const APPLICATION_STATUSES = applicationStatuses;
export default mongoose.model("Application", applicationSchema);
