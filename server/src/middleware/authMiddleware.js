import jwt from "jsonwebtoken";
import { getJwtSecret, SESSION_COOKIE } from "../config/auth.js";
import { httpError } from "../utils/httpError.js";

export function requireAuth(request, _response, next) {
  const token = request.cookies?.[SESSION_COOKIE];
  if (!token) {
    return next(httpError(401, "Authentication required"));
  }

  const secret = getJwtSecret();
  try {
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (typeof payload !== "object" || typeof payload.sub !== "string") {
      return next(httpError(401, "Authentication required"));
    }

    request.user = { id: payload.sub };
    return next();
  } catch {
    return next(httpError(401, "Authentication required"));
  }
}
