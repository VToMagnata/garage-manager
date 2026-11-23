
import {
  UserRound,
  BriefcaseBusiness,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import Link from "next/link";

export default function PrimaryPage() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#f3f8f4] px-4 py-8">
      {/* Elementos decorativos */}
      <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rotate-12 rounded-[50px] bg-[#dcefe3]" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rotate-12 rounded-[60px] bg-[#dcefe3]" />

      <div className="pointer-events-none absolute -left-20 top-0 h-64 w-96 -translate-y-10 rounded-br-[100px] border-b-[3px] border-r-[3px] border-[#155c43]" />
      <div className="pointer-events-none absolute -bottom-10 -right-20 h-64 w-96 rounded-tl-[100px] border-l-[3px] border-t-[3px] border-[#155c43]" />

      {/* Card principal */}
      <section className="relative z-10 w-full max-w-[730px] rounded-[30px] border border-white/80 bg-white/90 px-6 py-10 shadow-[0_25px_70px_rgba(20,70,48,0.12)] backdrop-blur-xl sm:px-10 sm:py-12 md:px-12">
        {/* Logo */}
        <div className="mb-7 flex items-center justify-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-[20px] bg-[#087a50] text-4xl font-medium text-white shadow-lg shadow-green-900/15">
            S
          </div>

          <span className="text-4xl font-bold tracking-tight text-[#14231d]">
            Salim
          </span>
        </div>

        {/* Título */}
        <div className="mb-9 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#14231d] sm:text-5xl">
            Bem-vindo!
          </h1>

          <p className="mt-3 text-base text-gray-500 sm:text-xl">
            Selecione como deseja acessar o sistema
          </p>
        </div>

        {/* Opções de acesso */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Cliente */}
          <Link
            href="/public/login/client"
            className="group flex flex-col items-center rounded-[23px] border border-[#83e8bc] bg-[#effbf4] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#32c98b] hover:shadow-xl hover:shadow-green-900/10 sm:p-6"
          >
            <UserRound
              size={43}
              strokeWidth={2}
              className="mb-3 text-[#168c5d]"
            />

            <h2 className="text-2xl font-bold text-[#14231d]">
              Cliente
            </h2>

            <p className="mt-2 min-h-12 text-center text-sm leading-6 text-gray-500">
              Acesse para visualizar
              <br />
              suas informações
            </p>

            <div className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl bg-[#08613f] px-4 py-4 font-semibold text-white shadow-md shadow-green-900/15 transition-colors group-hover:bg-[#087a50]">
              <span>Entrar como Cliente</span>
              <ArrowRight size={21} />
            </div>
          </Link>

          {/* Gerente */}
          <div className="flex flex-col items-center rounded-[23px] border border-[#e1e8e3] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#83dcb0] hover:shadow-xl hover:shadow-green-900/10 sm:p-6">
            <BriefcaseBusiness
              size={43}
              strokeWidth={2}
              className="mb-3 text-[#168c5d]"
            />

            <h2 className="text-2xl font-bold text-[#14231d]">
              Gerente
            </h2>

            <p className="mt-2 min-h-12 text-center text-sm leading-6 text-gray-500">
              Acesse o painel de
              <br />
              administração
            </p>

            <Link
              href="/public/login/adm"
              className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl bg-[#08613f] px-4 py-4 font-semibold text-white shadow-md shadow-green-900/15 transition-colors hover:bg-[#087a50]"
            >
              <span>Entrar como Gerente</span>
              <ArrowRight size={21} />
            </Link>

            <Link
              href="/public/login/adm/cadastro"
              className="mt-3 text-xs font-medium text-gray-400 transition-colors hover:text-[#168c5d]"
            >
              Não tem uma conta?{" "}
              <span className="font-semibold underline underline-offset-2">
                Criar conta
              </span>
            </Link>
          </div>
        </div>

        {/* Rodapé */}
        <div className="mt-10 flex items-center justify-center gap-3 text-sm text-gray-500">
          <div className="hidden h-px flex-1 bg-gray-200 sm:block" />

          <ShieldCheck
            size={22}
            className="shrink-0 text-[#168c5d]"
          />

          <span className="whitespace-nowrap">
            Sistema seguro e confiável
          </span>

          <div className="hidden h-px flex-1 bg-gray-200 sm:block" />
        </div>
      </section>
    </main>
  );
}
