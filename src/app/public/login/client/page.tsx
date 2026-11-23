
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  ArrowLeft,
  UserRound,
  Leaf,
} from "lucide-react";

export default function LoginCliente() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#f3f8f4] px-4 py-10">

      {/* Elementos decorativos */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rotate-12 rounded-[70px] bg-[#dcefe3]" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 h-96 w-96 rotate-12 rounded-[80px] bg-[#dcefe3]" />

      <div className="pointer-events-none absolute -left-20 top-0 h-72 w-96 -translate-y-10 rounded-br-[120px] border-b-[3px] border-r-[3px] border-[#155c43]/70" />
      <div className="pointer-events-none absolute -bottom-10 -right-20 h-72 w-96 rounded-tl-[120px] border-l-[3px] border-t-[3px] border-[#155c43]/70" />

      {/* Conteúdo */}
      <section className="relative z-10 w-full max-w-[470px]">

        {/* Voltar */}
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#52645a] transition-colors hover:text-[#087a50]"
        >
          <ArrowLeft size={18} />
          Voltar
        </Link>

        {/* Card */}
        <div className="rounded-[28px] border border-white/80 bg-white/95 p-7 shadow-[0_25px_70px_rgba(20,70,48,0.13)] backdrop-blur-xl sm:p-9">

          {/* Cabeçalho */}
          <div className="flex items-center justify-between border-b border-[#edf1ed] pb-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-[#087a50] text-2xl font-bold text-white shadow-md shadow-green-900/15">
                S
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#14231d]">
                  Salim
                </h1>

                <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[#168c5d]">
                  Gestão inteligente
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#dcefe3] bg-[#effbf4] px-3 py-2">
              <ShieldCheck size={15} className="text-[#168c5d]" />
              <span className="text-[10px] font-bold text-[#087a50]">
                Área segura
              </span>
            </div>
          </div>

          {/* Título */}
          <div className="mb-8 mt-8">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf8ef] text-[#168c5d]">
              <UserRound size={22} />
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-[#14231d]">
              Bem-vindo de volta!
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Entre com suas credenciais para acompanhar suas informações e sua vaga.
            </p>
          </div>

          {/* Formulário */}
          <form className="space-y-5">

            {/* E-mail */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#34483d]"
              >
                E-mail
              </label>

              <div className="flex h-[54px] items-center gap-3 rounded-xl border border-[#dfe8e1] bg-[#f9fbf9] px-4 transition-all focus-within:border-[#168c5d] focus-within:ring-4 focus-within:ring-emerald-100">
                <Mail size={19} className="shrink-0 text-[#168c5d]" />

                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="Digite seu e-mail"
                  className="h-full w-full bg-transparent text-sm text-[#14231d] outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* Senha */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#34483d]"
              >
                Senha
              </label>

              <div className="flex h-[54px] items-center gap-3 rounded-xl border border-[#dfe8e1] bg-[#f9fbf9] px-4 transition-all focus-within:border-[#168c5d] focus-within:ring-4 focus-within:ring-emerald-100">
                <LockKeyhole size={19} className="shrink-0 text-[#168c5d]" />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  className="h-full w-full bg-transparent text-sm text-[#14231d] outline-none placeholder:text-gray-400"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="shrink-0 text-gray-400 transition-colors hover:text-[#168c5d]"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Entrar */}
            <button
              type="submit"
              className="group flex h-[54px] w-full items-center justify-center gap-3 rounded-xl bg-[#08613f] text-sm font-bold text-white shadow-lg shadow-green-900/15 transition-all hover:-translate-y-0.5 hover:bg-[#087a50] hover:shadow-xl active:translate-y-0 active:scale-[0.98]"
            >
              Entrar como Cliente

              <ArrowRight
                size={19}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>
          </form>

          {/* Rodapé */}
          <div className="mt-8 flex items-center justify-center gap-2 border-t border-[#edf1ed] pt-6 text-xs font-medium text-gray-500">
            <ShieldCheck size={17} className="text-[#168c5d]" />
            Seus dados protegidos com segurança
          </div>
        </div>

        {/* Rodapé externo */}
        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-[#718078]">
          <Leaf size={14} className="text-[#168c5d]" />
          Salim · Gestão e organização
        </p>
      </section>
    </main>
  );
}
