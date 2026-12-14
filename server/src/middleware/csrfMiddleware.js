import { randomBytes, timingSafeEqual } from "node:crypto";
import {
  CSRF_COOKIE,
  csrfCookieOptions,
  getClientOrigin,
} from "../config/auth.js";
import { httpError } from "../utils/httpError.js";

export function issueCsrfToken(_request, response) {
  const token = randomBytes(32).toString("base64url");
  response.cookie(CSRF_COOKIE, token, csrfCookieOptions());
  response.status(200).json({ csrfToken: token });
}

export function requireCsrf(request, _response, next) {
  if (request.get("origin") !== getClientOrigin()) {
    return next(httpError(403, "Request origin is not allowed"));
  }

  const cookieToken = request.cookies?.[CSRF_COOKIE];
  const headerToken = request.get("x-csrf-token");
  const cookieBuffer = typeof cookieToken === "string" ? Buffer.from(cookieToken) : null;
  const headerBuffer = typeof headerToken === "string" ? Buffer.from(headerToken) : null;
  if (
    !cookieBuffer ||
    !headerBuffer ||
    cookieBuffer.length !== headerBuffer.length ||
    !timingSafeEqual(cookieBuffer, headerBuffer)
  ) {
    return next(httpError(403, "CSRF token is missing or invalid"));
  }

  return next();
}
