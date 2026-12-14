export const SESSION_COOKIE = "applytrack_session";
export const CSRF_COOKIE = "applytrack_csrf";
export const SESSION_DURATION_MS = 60 * 60 * 1000;

export function getClientOrigin() {
  const configuredOrigin =
    process.env.CLIENT_ORIGIN ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "http://localhost:5173");

  if (!configuredOrigin) {
    throw new Error("CLIENT_ORIGIN is required in production");
  }

  let parsedOrigin;
  try {
    parsedOrigin = new URL(configuredOrigin);
  } catch {
    throw new Error("CLIENT_ORIGIN must be a valid origin");
  }

  if (
    !["http:", "https:"].includes(parsedOrigin.protocol) ||
    parsedOrigin.origin !== configuredOrigin
  ) {
    throw new Error("CLIENT_ORIGIN must contain only an HTTP or HTTPS origin");
  }

  return parsedOrigin.origin;
}

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error(
      "JWT_SECRET is missing or too short. Set a private value of at least 32 bytes in server/.env. Generate one with: node -e \"console.log(require('node:crypto').randomBytes(32).toString('hex'))\"",
    );
  }
  return secret;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    maxAge: SESSION_DURATION_MS,
  };
}

export function csrfCookieOptions() {
  return {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    maxAge: SESSION_DURATION_MS,
  };
}

export function validateAuthConfig() {
  getClientOrigin();
  getJwtSecret();
}
