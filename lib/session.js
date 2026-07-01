import { NextResponse } from "next/server";
import { COOKIE_NAME, createToken } from "./jwt.js";

export async function sessionResponse(username, { status = 200 } = {}) {
  const token = await createToken(username);
  const res = NextResponse.json({ ok: true, user: username }, { status });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export function readCredentials(body) {
  return {
    username: (body?.username || "").toString().trim().toLowerCase(),
    password: (body?.password || "").toString(),
  };
}
