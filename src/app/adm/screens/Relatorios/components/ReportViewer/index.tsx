"use client";

import { useEffect, useState } from "react";
import { gerarRelatorio } from "@/app/adm/actions/Fun-PRIS";
import type { Relatorio, RelatorioDados } from "@/app/adm/store/ADM";

const dinheiro = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const comSinal = (n: number) => `${n < 0 ? "-" : "+"} ${dinheiro(Math.abs(n))}`;

const corSituacao: Record<string, string> = {
  "Em dia": "bg-emerald-50 text-emerald-700",
  Entrada: "bg-emerald-50 text-emerald-700",
  "Em débito": "bg-rose-50 text-rose-600",
  Saída: "bg-rose-50 text-rose-600",
  "Em andamento": "bg-sky-50 text-sky-700",
  Agendado: "bg-amber-50 text-amber-700",
  Encerrado: "bg-[#eef0ee] text-[#7c857f]",
};

const escapar = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default function ReportViewer({
  relatorio,
  onClose,
}: {
  relatorio: Relatorio;
  onClose: () => void;
}) {
  const [dados, setDados] = useState<RelatorioDados | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [versao, setVersao] = useState(0);

  // busca os dados de agora (e de novo quando clicar em Atualizar)
  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro("");

    gerarRelatorio(relatorio.id)
      .then((d) => {
        if (!ativo) return;
        if (d) setDados(d);
        else setErro("Não foi possível montar o relatório.");
      })
      .catch(() => {
        if (ativo) setErro("Não foi possível montar o relatório.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [relatorio.id, versao]);

  // abre uma janela só com o relatório e chama a impressão (escolha "Salvar como PDF")
  function baixarPdf() {
    if (!dados) return;

    const w = window.open("", "_blank", "width=900,height=700");
    if (!w) {
      setErro("O navegador bloqueou a janela. Libere os pop-ups e tente de novo.");
      return;
    }

    const cards = dados.cards
      .map(
        (c) =>
          `<div class="card"><small>${escapar(c.label)}</small><strong>${escapar(c.value)}</strong></div>`
      )
      .join("");

    const linhas = dados.linhas
      .map(
        (l) =>
          `<tr><td>${escapar(l.descricao)}</td><td>${escapar(l.data)}</td><td>${escapar(l.situacao)}</td><td class="num">${escapar(comSinal(l.valor))}</td></tr>`
      )
      .join("");

    w.document.write(`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${escapar(dados.titulo)}</title>
<style>
  body { font-family: Arial, sans-serif; color: #17211c; padding: 32px; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  p { margin: 0 0 20px; color: #6f7973; font-size: 13px; }
  .cards { display: flex; gap: 12px; margin-bottom: 24px; }
  .card { flex: 1; border: 1px solid #dce3de; border-radius: 8px; padding: 10px 12px; }
  .card small { display: block; color: #6f7973; font-size: 11px; }
  .card strong { font-size: 16px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th { text-align: left; color: #6f7973; border-bottom: 1px solid #dce3de; padding: 8px 6px; }
  td { border-bottom: 1px solid #eef0ee; padding: 8px 6px; }
  .num { text-align: right; white-space: nowrap; }
</style>
</head>
<body>
  <h1>${escapar(dados.titulo)}</h1>
  <p>${escapar(dados.subtitulo)}</p>
  <div class="cards">${cards}</div>
  <table>
    <thead><tr><th>Descrição</th><th>Data</th><th>Situação</th><th class="num">Valor</th></tr></thead>
    <tbody>${linhas || '<tr><td colspan="4">Nenhum registro.</td></tr>'}</tbody>
  </table>
</body>
</html>`);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  }

  return (
    <section className="overflow-hidden rounded-[17px] border border-[#dce5df] bg-white shadow-sm shadow-emerald-950/5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#edf0ed] px-5 py-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold tracking-[-0.02em]">
            {relatorio.name}
          </h3>

          <p className="mt-0.5 text-[10px] text-[#919994]">
            {dados ? dados.subtitulo : "Montando relatório..."}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            className="flex h-9 items-center rounded-[9px] border border-[#dfe4e0] bg-white px-3 text-[10px] font-bold text-[#747d77] disabled:opacity-60"
            type="button"
            disabled={carregando}
            onClick={() => setVersao((v) => v + 1)}
          >
            Atualizar
          </button>

          <button
            className="flex h-9 items-center rounded-[9px] bg-[#1d654b] px-3 text-[10px] font-bold text-white disabled:opacity-60"
            type="button"
            disabled={!dados || carregando}
            onClick={baixarPdf}
          >
            Baixar PDF
          </button>

          <button
            className="flex h-9 items-center rounded-[9px] border border-[#dfe4e0] bg-white px-3 text-[10px] font-bold text-[#747d77]"
            type="button"
            onClick={onClose}
          >
            Fechar
          </button>
        </div>
      </div>

      {erro && (
        <p className="px-5 pt-4 text-[11px] font-semibold text-rose-600">{erro}</p>
      )}

      <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
        {(dados?.cards ?? [1, 2, 3, 4].map((n) => ({ label: "...", value: "—" + n * 0 }))).map(
          (c, i) => (
            <div
              key={i}
              className="rounded-[11px] border border-[#e6ebe7] bg-[#fafbfa] px-3 py-2.5"
            >
              <p className="text-[10px] text-[#919994]">{c.label}</p>
              <p className="mt-0.5 text-sm font-bold">{c.value}</p>
            </div>
          )
        )}
      </div>

      <div className="overflow-x-auto px-5 pb-5">
        <table className="w-full min-w-[520px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#e6ebe7] text-[10px] text-[#919994]">
              <th className="px-2 py-2 font-bold">Descrição</th>
              <th className="px-2 py-2 font-bold">Data</th>
              <th className="px-2 py-2 font-bold">Situação</th>
              <th className="px-2 py-2 text-right font-bold">Valor</th>
            </tr>
          </thead>

          <tbody>
            {carregando && (
              <tr>
                <td colSpan={4} className="px-2 py-8 text-center text-xs text-[#919994]">
                  Montando relatório...
                </td>
              </tr>
            )}

            {!carregando && dados && dados.linhas.length === 0 && (
              <tr>
                <td colSpan={4} className="px-2 py-8 text-center text-xs text-[#919994]">
                  Nenhum registro para esse relatório.
                </td>
              </tr>
            )}

            {!carregando &&
              dados?.linhas.map((l) => (
                <tr key={l.id} className="border-b border-[#f0f2f0]">
                  <td className="px-2 py-2.5 font-semibold">{l.descricao}</td>
                  <td className="px-2 py-2.5 text-[#68716c]">{l.data}</td>
                  <td className="px-2 py-2.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        corSituacao[l.situacao] ?? "bg-[#eef0ee] text-[#7c857f]"
                      }`}
                    >
                      {l.situacao}
                    </span>
                  </td>
                  <td
                    className={`px-2 py-2.5 text-right font-bold ${
                      l.valor < 0 ? "text-rose-600" : "text-emerald-700"
                    }`}
                  >
                    {comSinal(l.valor)}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}