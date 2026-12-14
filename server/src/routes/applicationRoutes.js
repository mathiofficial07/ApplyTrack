import express from "express";
import {
  createApplication,
  deleteApplication,
  getApplication,
  getApplicationStats,
  listApplications,
  updateApplication,
  updateApplicationStatus,
} from "../controllers/applicationController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireCsrf } from "../middleware/csrfMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();

router.use(requireAuth);
router.get("/", asyncHandler(listApplications));
router.get("/stats", asyncHandler(getApplicationStats));
router.get("/:id", asyncHandler(getApplication));
router.post("/", requireCsrf, asyncHandler(createApplication));
router.put("/:id", requireCsrf, asyncHandler(updateApplication));
router.patch("/:id/status", requireCsrf, asyncHandler(updateApplicationStatus));
router.delete("/:id", requireCsrf, asyncHandler(deleteApplication));

export default router;
