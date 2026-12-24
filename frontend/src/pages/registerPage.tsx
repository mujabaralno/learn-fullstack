import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { api } from "../lib/api";
import type { User } from "../types";



// Garis bawah seperti baris di buku catatan
const inputClass =
  "w-full border-b-2 border-[#14213d]/30 bg-transparent py-3 text-lg text-[#14213d] " +
  "placeholder:text-[#14213d]/55 hover:border-[#14213d]/60 " +
  "focus:border-[#14213d] focus:outline-none focus-visible:bg-[#14213d]/5";

const Registerpage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const register = useMutation({
    mutationFn: () =>
      api<User>("/register", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    register.mutate();
  }

  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] bg-[#f7f8fa] text-[#14213d] lg:grid-cols-[1.1fr_1fr] lg:grid-rows-1">
      {/* Sampul buku */}
      <section className="flex flex-col justify-end bg-[#14213d] px-6 py-10 text-white sm:px-12 lg:py-16">
        <p className="max-w-[9ch] text-5xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-7xl xl:text-8xl">
          Tulis dulu, rapikan nanti.
        </p>
        <p className="mt-6 max-w-sm text-base leading-relaxed text-white/75">
          Satu tempat untuk semua catatanmu.
        </p>
      </section>

      {/* Halaman buku, dengan garis margin merah */}
      <section className="relative flex items-center px-6 py-12 pl-12 sm:pl-24">
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-6 w-px bg-[#c8102e] sm:left-12"
        />

        <form
          onSubmit={handleSubmit}
          className="flex w-full max-w-sm flex-col gap-8"
        >
          <h1 className="text-3xl font-semibold tracking-[-0.02em]">
            Buat akun
          </h1>

          <label className="flex flex-col gap-1 text-sm font-medium">
            Email
            <input
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium">
            Password
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={inputClass}
            />
          </label>

          <button
            type="submit"
            disabled={register.isPending}
            className="bg-[#14213d] px-6 py-4 text-base font-semibold text-white hover:bg-[#233763] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c8102e] active:bg-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {register.isPending ? "Memproses..." : "Daftar"}
          </button>

          <p className="text-black text-md text-center">
            sudah punya akun?{" "}
            <span>
              <a href="/login">login</a>
            </span>
          </p>

          {register.isError && (
            <p
              role="alert"
              className="border-l-4 border-[#c8102e] pl-3 text-sm text-[#a30d25]"
            >
              {register.error.message}
            </p>
          )}
          {register.isSuccess && (
            <p
              role="status"
              className="border-l-4 border-emerald-700 pl-3 text-sm text-emerald-800"
            >
              Berhasil mendaftar sebagai {register.data.email}
            </p>
          )}
        </form>
      </section>
    </main>
  );
};

export default Registerpage;
