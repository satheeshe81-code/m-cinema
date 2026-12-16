import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}


export async function GET() {
  const secret = process.env.ADMIN_SETUP_SECRET;
  return NextResponse.json({
    setupEnabled: Boolean(secret && secret.length >= 32),
    secretPresent: Boolean(secret),
    secretLengthValid: Boolean(secret && secret.length >= 32),
    environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "unknown",
    branch: process.env.VERCEL_GIT_COMMIT_REF ?? null,
  }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    if (!origin || new URL(origin).origin !== request.nextUrl.origin) {
      return NextResponse.json({ error: "Request origin rejected." }, { status: 403 });
    }

    const setupSecret = process.env.ADMIN_SETUP_SECRET;
    if (!setupSecret || setupSecret.length < 32) {
      return NextResponse.json({ error: "Admin setup is not enabled." }, { status: 503 });
    }

    const body = await request.json();
    const suppliedSecret = typeof body.setupSecret === "string" ? body.setupSecret : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!safeEqual(suppliedSecret, setupSecret)) {
      return NextResponse.json({ error: "Setup authorization failed." }, { status: 403 });
    }
    if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ error: "Enter a valid name and email address." }, { status: 400 });
    }
    if (password.length < 14 || password.length > 200) {
      return NextResponse.json({ error: "Password must be at least 14 characters." }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.$transaction(async (tx) => {
      const existingAdmin = await tx.user.count({ where: { role: "ADMIN" } });
      if (existingAdmin > 0) throw new Error("INITIAL_ADMIN_ALREADY_EXISTS");
      const created = await tx.user.create({
        data: { name, email, passwordHash, role: "ADMIN", isActive: true },
        select: { id: true, name: true, email: true, role: true },
      });
      await tx.auditLog.create({
        data: { action: "INITIAL_ADMIN_CREATED", entityType: "USER", entityId: created.id, userId: created.id },
      });
      return created;
    }, { isolationLevel: "Serializable" });

    return NextResponse.json({ status: "created", user }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "INITIAL_ADMIN_ALREADY_EXISTS") {
      return NextResponse.json({ error: "Initial admin setup is already complete." }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to complete admin setup." }, { status: 500 });
  }
}
