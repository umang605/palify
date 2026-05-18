import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { awardPP } from "@/lib/pp";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json();
  if (!name || !email || !password) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }
  const hashed = await bcrypt.hash(password, 10);
  const user = await db.user.create({
    data: { name, email, password: hashed },
  });
  await awardPP(user.id, 100, "signup_bonus");
  return NextResponse.json({ id: user.id }, { status: 201 });
}
