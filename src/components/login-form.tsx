"use client";

import { useActionState } from "react";

import { loginAction, type LoginState } from "@/app/actions/auth";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2">
        <span className="text-label-lg text-on-surface">Email Operasional</span>
        <div className="relative flex items-center">
          <span
            className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-title-md pointer-events-none"
            aria-hidden="true"
          >
            mail
          </span>
          <input
            type="email"
            name="email"
            required
            defaultValue="admin@concertly.id"
            placeholder="admin@concertly.id"
            className="w-full pl-11 pr-4 py-3 rounded-md bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
          />
        </div>
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-label-lg text-on-surface">Kata Sandi</span>
        <div className="relative flex items-center">
          <span
            className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-title-md pointer-events-none"
            aria-hidden="true"
          >
            lock
          </span>
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            className="w-full pl-11 pr-4 py-3 rounded-md bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
          />
        </div>
      </label>

      <div className="flex items-center justify-between text-label-sm">
        <label className="inline-flex items-center gap-2 text-on-surface-variant cursor-pointer">
          <input
            type="checkbox"
            defaultChecked
            className="rounded bg-surface-container border-outline-variant accent-primary focus:ring-neon-violet"
          />
          <span>Ingat sesi ini</span>
        </label>
        <span className="text-on-surface-variant">Demo lokal</span>
      </div>

      {state.error ? (
        <div
          role="alert"
          className="rounded-md border border-error-container bg-error-container/40 px-3.5 py-3 text-label-lg text-on-error-container"
        >
          {state.error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-container transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <span className="text-label-lg">
          {pending ? "Memeriksa..." : "Masuk ke Dashboard"}
        </span>
        <span
          className="material-symbols-outlined text-title-md"
          aria-hidden="true"
        >
          login
        </span>
      </button>

      <p className="text-label-sm text-on-surface-variant">
        Akun demo: <span className="font-mono text-on-surface">admin@concertly.id</span>{" "}
        / <span className="font-mono text-on-surface">concertly123</span>
      </p>
    </form>
  );
}
