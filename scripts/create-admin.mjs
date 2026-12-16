import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
try {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!name || !email || !password) throw new Error("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD before running this script.");
  if (password.length < 14) throw new Error("ADMIN_PASSWORD must be at least 14 characters long.");
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role: "ADMIN", isActive: true },
    create: { name, email, passwordHash, role: "ADMIN", isActive: true },
    select: { id: true, name: true, email: true, role: true },
  });
  console.log("Admin account ready:", user.email, "(" + user.role + ")");
} finally { await prisma.$disconnect(); }
