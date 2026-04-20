import { NextResponse } from "next/server";

import { createSessionCookieValue, findUserByEmail, getRoleHome, SESSION_COOKIE } from "@/lib/auth";

export async function POST(request: Request) {
  const formData = await request.formData();
  const email = String(formData.get("email") ?? "").trim();
  const nextPath = String(formData.get("next") ?? "").trim();

  if (!email) {
    return NextResponse.redirect(new URL("/login", request.url), 303);
  }

  const user = await findUserByEmail(email);

  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url), 303);
  }

  const destination =
    nextPath && nextPath.startsWith("/") ? nextPath : getRoleHome(user.role);

  const response = NextResponse.redirect(new URL(destination, request.url), 303);
  response.cookies.set({
    name: SESSION_COOKIE,
    value: createSessionCookieValue(user),
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
  });

  return response;
}
