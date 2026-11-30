import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAdminSession, hasRole } from "@/lib/auth";
import { mutateDatabase } from "@/lib/db";
import { hashPassword } from "@/lib/default-data";
import type { AdminRole } from "@/types/cms";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "admin")) {
    return NextResponse.json(
      { error: "Only Admins can create team accounts." },
      { status: 403 }
    );
  }

  const body = (await request.json()) as {
    name?: string;
    email?: string;
    password?: string;
    role?: AdminRole;
  };

  if (!body.name?.trim() || !body.email?.trim() || !body.password || body.password.length < 8) {
    return NextResponse.json(
      { error: "Name, email, and a password of at least 8 characters are required." },
      { status: 400 }
    );
  }

  const email = body.email.trim().toLowerCase();
  const created = await mutateDatabase((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return null;
    }
    const user = {
      id: crypto.randomUUID(),
      email,
      name: body.name!.trim(),
      role: (body.role || "staff") as AdminRole,
      passwordHash: hashPassword(body.password!),
      active: true,
      lastLoginAt: null,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    const { passwordHash: _ignored, ...safe } = user;
    return safe;
  });

  if (!created) {
    return NextResponse.json(
      { error: "A user with that email already exists." },
      { status: 409 }
    );
  }

  return NextResponse.json({ user: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "admin")) {
    return NextResponse.json(
      { error: "Only Admins can update team roles or passwords." },
      { status: 403 }
    );
  }

  const body = (await request.json()) as {
    id?: string;
    name?: string;
    role?: AdminRole;
    active?: boolean;
    password?: string;
  };

  if (!body.id) {
    return NextResponse.json({ error: "User id required." }, { status: 400 });
  }

  const updated = await mutateDatabase((db) => {
    const user = db.users.find((u) => u.id === body.id);
    if (!user) return null;
    if (body.name) user.name = body.name.trim();
    if (body.role) user.role = body.role;
    if (typeof body.active === "boolean") user.active = body.active;
    if (body.password && body.password.length >= 8) {
      user.passwordHash = hashPassword(body.password);
    }
    const { passwordHash: _ignored, ...safe } = user;
    return safe;
  });

  if (!updated) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  return NextResponse.json({ user: updated });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "admin")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id || id === session?.userId) {
    return NextResponse.json(
      { error: "Cannot delete your own active session account." },
      { status: 400 }
    );
  }

  await mutateDatabase((db) => {
    db.users = db.users.filter((u) => u.id !== id);
  });

  return NextResponse.json({ success: true });
}
