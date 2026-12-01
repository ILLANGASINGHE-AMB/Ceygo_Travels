import crypto from "crypto";
import { cookies } from "next/headers";
import type { AdminRole } from "@/types/cms";
import { getDatabase, mutateDatabase } from "@/lib/db";
import { verifyPassword } from "@/lib/default-data";

export const SESSION_COOKIE_NAME = "ceygo_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSession {
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString("hex");

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || EPHEMERAL_DEV_SECRET;
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(session: Omit<AdminSession, "exp">): string {
  const full: AdminSession = {
    ...session,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(full)).toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  const expectedSig = signPayload(payloadB64);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf-8")
    ) as AdminSession;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<AdminSession | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const db = await getDatabase();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.active
  );
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;

  await mutateDatabase((current) => {
    const target = current.users.find((u) => u.id === user.id);
    if (target) {
      target.lastLoginAt = new Date().toISOString();
    }
  });

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
}

const ROLE_WEIGHT: Record<AdminRole, number> = {
  staff: 1,
  manager: 2,
  admin: 3,
};

export function hasRole(session: AdminSession | null, minimum: AdminRole): boolean {
  if (!session) return false;
  return ROLE_WEIGHT[session.role] >= ROLE_WEIGHT[minimum];
}
