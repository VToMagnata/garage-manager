"use client";

import { useState, useActionState } from "react";
import Link from "next/link";
import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  ArrowLeft,
  Leaf,
  BriefcaseBusiness,
} from "lucide-react";
import { cadastroADM } from "@/app/public/actions/CadastroADM";

const boxClass =
  "flex h-[54px] w-full items-center gap-3 rounded-xl border border-[#dfe8e1] bg-[#f9fbf9] px-4 transition-all focus-within:border-[#168c5d] focus-within:ring-4 focus-within:ring-emerald-100";

const inputClass =
  "h-full min-w-0 flex-1 bg-transparent text-sm text-[#14231d] outline-none placeholder:text-gray-400";

const labelClass = "mb-2 block text-sm font-semibold text-[#34483d]";

const erroClass = "mt-1.5 text-xs font-semibold text-rose-600";

export default function CadastroADM() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // 👈 novo: liga o formulário na função do servidor
  const [state, formAction, pending] = useActionState(cadastroADM, undefined);

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#f3f8f4] px-4 py-10">
      {/* Elementos decorativos */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rotate-12 rounded-[70px] bg-[#dcefe3]" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 h-96 w-96 rotate-12 rounded-[80px] bg-[#dcefe3]" />

      <div className="pointer-events-none absolute -left-20 top-0 h-72 w-96 -translate-y-10 rounded-br-[120px] border-b-[3px] border-r-[3px] border-[#155c43]/70" />
      <div className="pointer-events-none absolute -bottom-10 -right-20 h-72 w-96 rounded-tl-[120px] border-l-[3px] border-t-[3px] border-[#155c43]/70" />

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
          <div className="mb-7 mt-8">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf8ef] text-[#168c5d]">
              <BriefcaseBusiness size={22} />
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-[#14231d]">
              Criar conta de gerente
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Cadastre seus dados para começar a administrar seu estabelecimento.
            </p>
          </div>

          {/* Formulário */}
          <form action={formAction} className="space-y-5">
            {/* Nome */}
            <div>
              <label htmlFor="name" className={labelClass}>
                Nome completo
              </label>

              <div className={boxClass}>
                <UserRound className="h-[19px] w-[19px] shrink-0 text-[#168c5d]" />

                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  defaultValue={state?.valores?.name}
                  placeholder="Digite seu nome completo"
                  className={inputClass}
                />
              </div>
              {state?.campos?.name && (
                <p className={erroClass}>{state.campos.name[0]}</p>
              )}
            </div>

            {/* E-mail */}
            <div>
              <label htmlFor="email" className={labelClass}>
                E-mail administrativo
              </label>

              <div className={boxClass}>
                <Mail className="h-[19px] w-[19px] shrink-0 text-[#168c5d]" />

                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  defaultValue={state?.valores?.email}
                  placeholder="Digite seu e-mail"
                  className={inputClass}
                />
              </div>
              {state?.campos?.email && (
                <p className={erroClass}>{state.campos.email[0]}</p>
              )}
            </div>

            {/* Senha */}
            <div>
              <label htmlFor="password" className={labelClass}>
                Senha
              </label>

              <div className={boxClass}>
                <LockKeyhole className="h-[19px] w-[19px] shrink-0 text-[#168c5d]" />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Crie uma senha (mínimo 8 caracteres)"
                  className={inputClass}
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
              {state?.campos?.password && (
                <p className={erroClass}>{state.campos.password[0]}</p>
              )}
            </div>

            {/* Confirmar senha */}
            <div>
              <label htmlFor="confirmPassword" className={labelClass}>
                Confirmar senha
              </label>

              <div className={boxClass}>
                <LockKeyhole className="h-[19px] w-[19px] shrink-0 text-[#168c5d]" />

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Digite sua senha novamente"
                  className={inputClass}
                />

                <button
                  type="button"
                  aria-label={
                    showConfirmPassword ? "Ocultar senha" : "Mostrar senha"
                  }
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="shrink-0 text-gray-400 transition-colors hover:text-[#168c5d]"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
              {state?.campos?.confirmPassword && (
                <p className={erroClass}>{state.campos.confirmPassword[0]}</p>
              )}
            </div>

            {/* Erro geral (ex.: e-mail já cadastrado) */}
            {state?.erro && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-600">
                {state.erro}
              </p>
            )}

            {/* Cadastrar */}
            <button
              type="submit"
              disabled={pending}
              className="group mt-3 flex h-[54px] w-full items-center justify-center gap-3 rounded-xl bg-[#08613f] text-sm font-bold text-white shadow-lg shadow-green-900/15 transition-all hover:-translate-y-0.5 hover:bg-[#087a50] hover:shadow-xl active:translate-y-0 active:scale-[0.98] disabled:opacity-60"
            >
              {pending ? "Criando conta..." : "Criar minha conta"}

              {!pending && (
                <ArrowRight
                  size={19}
                  className="transition-transform group-hover:translate-x-1"
                />
              )}
            </button>
          </form>

          {/* Login */}
          <p className="mt-6 text-center text-sm text-gray-500">
            Já possui uma conta?{" "}
            <Link
              href="/public/login/adm"
              className="font-bold text-[#087a50] transition-colors hover:text-[#168c5d]"
            >
              Fazer login
            </Link>
          </p>

          {/* Segurança */}
          <div className="mt-7 flex items-center justify-center gap-2 border-t border-[#edf1ed] pt-6 text-xs font-medium text-gray-500">
            <ShieldCheck size={17} className="text-[#168c5d]" />
            Seus dados protegidos com segurança
          </div>
        </div>

        {/* Rodapé */}
        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-[#718078]">
          <Leaf size={14} className="text-[#168c5d]" />
          Salim · Gestão e organização
        </p>
      </section>
    </main>
  );
}