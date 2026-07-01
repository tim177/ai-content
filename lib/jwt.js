import { SignJWT, jwtVerify } from "jose";

export const COOKIE_NAME = "auth";

function secretKey() {
  return new TextEncoder().encode(process.env.AUTH_SECRET || "dev-insecure-secret");
}

export async function createToken(username) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(username)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function verifyToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}
