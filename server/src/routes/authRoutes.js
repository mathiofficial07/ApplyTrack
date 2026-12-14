import express from "express";
import rateLimit from "express-rate-limit";
import {
  getCurrentUser,
  login,
  logout,
  register,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { issueCsrfToken, requireCsrf } from "../middleware/csrfMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts. Try again later." },
});

router.get("/csrf", issueCsrfToken);
router.post("/register", authRateLimit, requireCsrf, asyncHandler(register));
router.post("/login", authRateLimit, requireCsrf, asyncHandler(login));
router.post("/logout", requireCsrf, logout);
router.get("/me", requireAuth, asyncHandler(getCurrentUser));

export default router;
