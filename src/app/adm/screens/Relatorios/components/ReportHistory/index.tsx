"use client";

import { useEffect, useState } from "react";
import Icon from "@/app/adm/components/Icon";
import ReportViewer from "@/app/adm/screens/Relatorios/components/ReportViewer";
import { useADM_PROPS, type Relatorio } from "@/app/adm/store/ADM";

const nomes: Record<Relatorio["type"], string> = {
  Mov: "Cliente temporário",
  Mensa: "Mensalistas",
  Despes: "Receitas e despesas",
};

// "2026-12-25" -> "25/12/2026"
const dataBR = (iso: string) => {
  const [ano, mes, dia] = iso.split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : "—";
};

export default function ReportHistory() {
  const relatorios = useADM_PROPS((s) => s.ArrayRelatorios);
  const aberto = useADM_PROPS((s) => s.relatorioAberto);
  const loadRelatorios = useADM_PROPS((s) => s.loadRelatorios);
  const abrirRelatorio = useADM_PROPS((s) => s.abrirRelatorio);
  const removeRelatorio = useADM_PROPS((s) => s.removeRelatorio);

  const [erro, setErro] = useState("");

  useEffect(() => {
    loadRelatorios();
  }, [loadRelatorios]);

  const relatorioAberto = relatorios.find((r) => r.id === aberto) ?? null;

  async function handleApagar(r: Relatorio) {
    if (!window.confirm(`Apagar o relatório "${r.name}"?`)) return;

    setErro("");
    const res = await removeRelatorio(r.id);
    if (!res.ok) setErro(res.erro);
  }

  return (
    <div className="space-y-[18px]">
      {relatorioAberto && (
        <ReportViewer
          key={relatorioAberto.id}
          relatorio={relatorioAberto}
          onClose={() => abrirRelatorio(null)}
        />
      )}

      <section className="overflow-hidden rounded-[17px] border border-[#dce5df] bg-white shadow-sm shadow-emerald-950/5">
        <div className="border-b border-[#edf0ed] px-5 py-4">
          <h3 className="text-sm font-bold tracking-[-0.02em]">
            Relatórios gerados
          </h3>

          <p className="mt-0.5 text-[10px] text-[#919994]">
            Abra de novo quando quiser: ele é refeito com os dados de agora.
          </p>
        </div>

        {relatorios.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-xs text-[#919994]">
              Nenhum relatório gerado ainda.
            </p>
          </div>
        ) : (
          <div>
            {relatorios.map((r) => (
              <div
                key={r.id}
                className={`flex items-center gap-3 border-b border-[#eff1ef] px-5 py-3.5 last:border-0 ${
                  r.id === aberto ? "bg-[#f3f9f6]" : ""
                }`}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#e9f3ee] text-[#23654d]">
                  <Icon name="file" className="size-4" />
                </span>

                <div className="min-w-0 flex-1">
                  <strong className="block truncate text-xs">{r.name}</strong>
                  <span className="mt-0.5 block text-[10px] text-[#8a938d]">
                    {nomes[r.type]} ·{" "}
                    {r.de && r.ate
                      ? `${dataBR(r.de)} a ${dataBR(r.ate)}`
                      : "Situação atual"}
                  </span>
                  <span className="block text-[9px] text-[#a0a6a2]">
                    Gerado em{" "}
                    {new Date(r.createdAt).toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <button
                  className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#dfe5e1] bg-white px-3 text-[10px] font-bold text-[#28664f] shadow-sm"
                  type="button"
                  onClick={() => abrirRelatorio(r.id)}
                >
                  {r.id === aberto ? "Aberto" : "Abrir"}
                </button>

                <button
                  aria-label={`Apagar relatório ${r.name}`}
                  className="grid size-8 shrink-0 place-items-center rounded-lg border border-rose-100 bg-rose-50 text-rose-600"
                  type="button"
                  onClick={() => handleApagar(r)}
                >
                  <Icon name="trash" className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {erro && (
          <p className="border-t border-[#eff1ef] px-5 py-3 text-[11px] font-semibold text-rose-600">
            {erro}
          </p>
        )}
      </section>
    </div>
  );
}