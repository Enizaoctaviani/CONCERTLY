"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";

import { endAdminSession, startAdminSession } from "@/lib/auth";
import { db, ensureDatabase } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { admins } from "@/lib/schema";

export type LoginState = { error?: string };

const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  await ensureDatabase();

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Masukkan email dan kata sandi yang valid." };
  }

  const email = parsed.data.email.toLowerCase();
  const found = await db
    .select()
    .from(admins)
    .where(eq(admins.email, email))
    .limit(1);
  const admin = found[0];

  if (!admin || !verifyPassword(parsed.data.password, admin.passwordHash)) {
    return { error: "Email atau kata sandi salah." };
  }

  await startAdminSession(admin);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await endAdminSession();
  redirect("/admin/login");
}
