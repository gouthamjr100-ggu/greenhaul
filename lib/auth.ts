import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getSupabaseAdminClient, hasSupabaseServerEnv } from "./supabase-server.ts";

export const SESSION_COOKIE = "greenhaul_session";

export type UserRole = "customer" | "driver" | "admin";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

type SessionCookiePayload = SessionUser & {
  issuedAt: string;
};

type ProfileRow = {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
};

const usersPath = path.join(process.cwd(), "data", "dev-users.json");

function encodeSession(payload: SessionCookiePayload) {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function decodeSession(value: string) {
  try {
    return JSON.parse(
      Buffer.from(value, "base64url").toString("utf8"),
    ) as SessionCookiePayload;
  } catch {
    return null;
  }
}

async function readLocalUsers() {
  const fileContents = await readFile(usersPath, "utf8");
  return JSON.parse(fileContents) as SessionUser[];
}

async function readSupabaseUsers() {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .order("role", { ascending: true })
    .order("full_name", { ascending: true });

  if (error) {
    throw new Error(`Failed to load auth profiles from Supabase: ${error.message}`);
  }

  return (data ?? []).map((row) => {
    const profile = row as ProfileRow;
    return {
      id: profile.id,
      name: profile.full_name,
      email: profile.email,
      role: profile.role,
    } satisfies SessionUser;
  });
}

export async function listAvailableUsers() {
  if (hasSupabaseServerEnv()) {
    try {
      const users = await readSupabaseUsers();
      if (users.length > 0) {
        return users;
      }
    } catch {
      // Fall back to local demo users when Supabase auth profiles are not ready yet.
    }
  }

  return readLocalUsers();
}

export async function findUserByEmail(email: string) {
  const users = await listAvailableUsers();
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function getCurrentSessionUser() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;

  if (!raw) {
    return null;
  }

  const session = decodeSession(raw);

  if (!session) {
    return null;
  }

  return {
    id: session.id,
    name: session.name,
    email: session.email,
    role: session.role,
  } satisfies SessionUser;
}

export function createSessionCookieValue(user: SessionUser) {
  return encodeSession({
    ...user,
    issuedAt: new Date().toISOString(),
  });
}

export function getRoleHome(role: UserRole) {
  switch (role) {
    case "admin":
      return "/admin";
    case "driver":
      return "/driver";
    case "customer":
    default:
      return "/book";
  }
}

export async function requireUser(allowedRoles?: UserRole[]) {
  const user = await getCurrentSessionUser();

  if (!user) {
    redirect("/login");
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    redirect(getRoleHome(user.role));
  }

  return user;
}
