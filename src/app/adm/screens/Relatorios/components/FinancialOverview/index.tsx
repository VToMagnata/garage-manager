"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "@/app/adm/components/Icon";
import { useADM_PROPS, type Despesa } from "@/app/adm/store/ADM";

const dinheiro = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const chaveMes = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const nomeMes = (d: Date) =>
  `${maiuscula(d.toLocaleDateString("pt-BR", { month: "long" }))} ${d.getFullYear()}`;

const mesCurto = (d: Date) =>
  maiuscula(d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""));

function ultimosMeses(qtd: number): Date[] {
  const hoje = new Date();
  return Array.from(
    { length: qtd },
    (_, i) => new Date(hoje.getFullYear(), hoje.getMonth() - (qtd - 1 - i), 1)
  );
}

function totaisDoMes(lista: Despesa[], chave: string) {
  let receitas = 0;
  let despesas = 0;

  for (const d of lista) {
    if (chaveMes(new Date(d.data)) !== chave) continue;
    if (d.tipo === "entrada") receitas += d.valor;
    else despesas += d.valor;
  }
  
  return { receitas, despesas, saldo: receitas - despesas };
}

const variacao = (atual: number, anterior: number) =>
  anterior === 0 ? null : ((atual - anterior) / Math.abs(anterior)) * 100;

const porcento = (v: number) => `${Math.abs(v).toFixed(1).replace(".", ",")}%`;

function quando(iso: string) {
  const d = new Date(iso);
  const hora = d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);

  if (d.toDateString() === hoje.toDateString()) return `Hoje, ${hora}`;
  if (d.toDateString() === ontem.toDateString()) return `Ontem, ${hora}`;

  const dia = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  return `${dia}, ${hora}`;
}

export default function FinancialOverview() {
  const despesas = useADM_PROPS((s) => s.ArrayDespesas);
  const loadDespesas = useADM_PROPS((s) => s.loadDespesas);
  const clients = useADM_PROPS((s) => s.ArrayClients);
  const vagas = useADM_PROPS((s) => s.ArrayVagacie);

  useEffect(() => {
    loadDespesas();
  }, [loadDespesas]);

  const meses = useMemo(() => ultimosMeses(6), []);
  const [mesSel, setMesSel] = useState(chaveMes(new Date()));

  const dataSel =
    meses.find((m) => chaveMes(m) === mesSel) ?? meses[meses.length - 1];
  const dataAnterior = new Date(dataSel.getFullYear(), dataSel.getMonth() - 1, 1);

  const atual = totaisDoMes(despesas, chaveMes(dataSel));
  const anterior = totaisDoMes(despesas, chaveMes(dataAnterior));

  const varSaldo = variacao(atual.saldo, anterior.saldo);
  const varReceitas = variacao(atual.receitas, anterior.receitas);

  const aReceber = clients.reduce((t, c) => (c.money < 0 ? t - c.money : t), 0);
  const pendentes = vagas.filter((v) => v.busy && !v.pago).length;

  const grafico = meses.map((m) => ({
    mes: mesCurto(m),
    ...totaisDoMes(despesas, chaveMes(m)),
  }));
  const maior = Math.max(1, ...grafico.flatMap((g) => [g.receitas, g.despesas]));
  const altura = (v: number) =>
    v === 0 ? "0%" : `${Math.max((v / maior) * 100, 3)}%`;

  const recentes = despesas.slice(0, 4);

  const cards = [
    {
      label: "Receitas",
      value: dinheiro(atual.receitas),
      note:
        varReceitas === null
          ? "sem mês anterior para comparar"
          : `${varReceitas >= 0 ? "+" : "-"} ${porcento(varReceitas)} vs mês anterior`,
      icon: "chart" as const,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Despesas",
      value: dinheiro(atual.despesas),
      note:
        atual.receitas > 0
          ? `${porcento((atual.despesas / atual.receitas) * 100)} das receitas`
          : "sem receitas no mês",
      icon: "wallet" as const,
      tone: "bg-rose-50 text-rose-700",
    },
    {
      label: "A receber",
      value: dinheiro(aReceber),
      note: `${pendentes} ${pendentes === 1 ? "mensalidade" : "mensalidades"}`,
      icon: "calendar" as const,
      tone: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold">Resumo financeiro</h2>
          <p className="mt-1 text-[10px] text-[#959c97]">
            Resultado consolidado de {nomeMes(dataSel).toLowerCase()}
          </p>
        </div>
        <select
          className="h-9 rounded-lg border border-[#dfe4e0] bg-white px-3 text-[10px] font-semibold text-[#68716c] outline-none"
          value={mesSel}
          onChange={(e) => setMesSel(e.target.value)}
        >
          {[...meses].reverse().map((m) => (
            <option key={chaveMes(m)} value={chaveMes(m)}>
              {nomeMes(m)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-[#1d654b] bg-gradient-to-br from-[#226c51] to-[#18533d] p-[19px] text-white shadow-xl shadow-emerald-900/10">
          <div className="flex items-center justify-between">
            <span className="grid size-9 place-items-center rounded-[10px] bg-white/15">
              <Icon name="wallet" className="size-[18px]" />
            </span>
            {varSaldo !== null && (
              <span className="text-[9px] font-bold text-[#b9e0cc]">
                {varSaldo >= 0 ? "↗" : "↘"} {porcento(varSaldo)}
              </span>
            )}
          </div>
          <p className="mb-1 mt-4 text-[10px] text-white/65">Saldo do mês</p>
          <strong className="text-[25px] tracking-[-0.055em]">
            {dinheiro(atual.saldo)}
          </strong>
          <small className="mt-1.5 block text-[9px] text-white/50">
            Após despesas operacionais
          </small>
        </article>

        {cards.map((item) => (
          <article
            className="rounded-2xl border border-[#e1e6e1] bg-white p-[19px] shadow-sm shadow-emerald-950/5"
            key={item.label}
          >
            <span className={`grid size-9 place-items-center rounded-[10px] ${item.tone}`}>
              <Icon name={item.icon} className="size-[18px]" />
            </span>
            <p className="mb-1 mt-4 text-[10px] text-[#89918c]">{item.label}</p>
            <strong className="text-[23px] tracking-[-0.055em]">{item.value}</strong>
            <small className="mt-1.5 block text-[9px] text-[#a0a6a2]">{item.note}</small>
          </article>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[1.35fr_.85fr]">
        <article className="rounded-[17px] border border-[#e0e5e0] bg-white p-5 shadow-sm shadow-emerald-950/5">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xs font-bold">Receitas e despesas</h3>
              <p className="mt-1 text-[9px] text-[#969d98]">Últimos 6 meses</p>
            </div>
            <div className="flex gap-3 text-[9px] text-[#8e9691]">
              <span className="flex items-center gap-1.5">
                <i className="size-2 rounded-sm bg-[#2d7357]" />
                Receitas
              </span>
              <span className="flex items-center gap-1.5">
                <i className="size-2 rounded-sm bg-[#e5a397]" />
                Despesas
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-40 items-end justify-around gap-3 border-b border-[#e8ebe8] px-2">
            {grafico.map((item) => (
              <div
                className="flex h-full flex-1 flex-col items-center justify-end"
                key={item.mes}
              >
                <div className="flex h-[125px] w-full max-w-12 items-end justify-center gap-1">
                  <span
                    className="w-[38%] rounded-t bg-[#2d7357]"
                    style={{ height: altura(item.receitas) }}
                    title={dinheiro(item.receitas)}
                  />
                  <span
                    className="w-[38%] rounded-t bg-[#e5a397]"
                    style={{ height: altura(item.despesas) }}
                    title={dinheiro(item.despesas)}
                  />
                </div>
                <span className="mt-2 text-[8px] text-[#9ba29d]">{item.mes}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[17px] border border-[#e0e5e0] bg-white p-5 shadow-sm shadow-emerald-950/5">
          <div className="mb-3 flex items-start justify-between">
            <div>
              <h3 className="text-xs font-bold">Movimentações recentes</h3>
              <p className="mt-1 text-[9px] text-[#969d98]">Entradas e saídas</p>
            </div>
            <button className="text-[#929993]" type="button" aria-label="Mais opções">
              <Icon name="more" className="size-4" />
            </button>
          </div>

          <div>
            {recentes.length === 0 && (
              <p className="py-6 text-center text-[10px] text-[#a0a6a2]">
                Nenhuma movimentação ainda.
              </p>
            )}

            {recentes.map((t) => {
              const entrada = t.tipo === "entrada";

              return (
                <div
                  className="flex items-center gap-3 border-b border-[#eff1ef] py-2.5 last:border-0"
                  key={t.id}
                >
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                      entrada ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    <Icon name={entrada ? "arrow" : "wallet"} className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-[10px]">{t.descricao}</strong>
                    <span className="mt-0.5 block text-[8px] text-[#9ba19d]">
                      {quando(t.data)}
                    </span>
                  </div>
                  <strong
                    className={`text-[9px] ${entrada ? "text-emerald-700" : "text-rose-600"}`}
                  >
                    {entrada ? "+" : "-"} {dinheiro(t.valor)}
                  </strong>
                </div>
              );
            })}
          </div>
        </article>
      </div>
    </section>
  );
}