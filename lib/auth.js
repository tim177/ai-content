import { cookies } from "next/headers";
import { COOKIE_NAME, verifyToken } from "./jwt.js";

export async function getSessionUser() {
  return verifyToken(cookies().get(COOKIE_NAME)?.value);
}
