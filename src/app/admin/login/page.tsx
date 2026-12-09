import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

import { LoginForm } from "@/components/login-form";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Login Admin",
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center">
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              admin_panel_settings
            </span>
          </div>
          <span className="font-headline text-title-lg text-on-surface tracking-wide">
            CONCERTLY ADMIN
          </span>
          <p className="text-body-md text-on-surface-variant text-balance">
            Masuk ke panel operasional promotor &amp; manajemen tiket.
          </p>
        </div>

        <main className="bg-surface-container-low border border-outline-variant rounded-xl p-6 md:p-8 flex flex-col gap-6">
          <h1 className="font-headline text-headline-md text-on-surface">
            Masuk Akun Admin
          </h1>
          <LoginForm />
        </main>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-label-lg text-on-surface-variant hover:text-on-surface"
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              arrow_back
            </span>
            <span>Kembali ke Situs Publik</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
