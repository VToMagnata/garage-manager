"use client";

import Icon from "@/app/adm/components/Icon";
import ModalEdit from "@/app/adm/screens/Vagas/components/ModalEdit";
import { useADM_PROPS, type Vagancie } from "@/app/adm/store/ADM";
import { useMemo, useState } from "react";

type Status = "andamento" | "programada" | "encerrada";

// "2026-12-25" -> "25/12/2026"
const formatar = (iso: string) => {
  const [ano, mes, dia] = iso.split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : "—";
};

function statusDe(v: Vagancie): Status {
  const d = new Date();
  const hoje = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  if (v.feriasReturn && hoje > v.feriasReturn) return "encerrada";
  if (v.feriasExit && hoje < v.feriasExit) return "programada";
  return "andamento";
}

const rotulos: Record<Status, { texto: string; classe: string }> = {
  andamento: { texto: "Em férias", classe: "bg-amber-100 text-amber-800" },
  programada: { texto: "Programada", classe: "bg-sky-50 text-sky-700" },
  encerrada: { texto: "Encerrada", classe: "bg-[#eef0ee] text-[#7c857f]" },
};

const ordem: Record<Status, number> = {
  andamento: 0,
  programada: 1,
  encerrada: 2,
};

export default function VacationVacancies() {
  const vagas = useADM_PROPS((s) => s.ArrayVagacie);
  const [editando, setEditando] = useState<string | null>(null);

  // férias só existem em vaga com cliente
  const vacations = useMemo(
    () =>
      vagas
        .filter((v) => v.feriasIs && v.client)
        .map((v) => ({ vaga: v, status: statusDe(v) }))
        .sort((a, b) => ordem[a.status] - ordem[b.status]),
    [vagas]
  );

  return (
    <section className="overflow-hidden rounded-[17px] border border-[#e0e5e0] bg-white shadow-sm shadow-emerald-950/5">
      <div className="flex items-start justify-between border-b border-[#edf0ed] px-5 py-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-amber-50 text-amber-700">
              <Icon name="calendar" className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold">Vagas em férias</h2>
              <p className="mt-0.5 text-[10px] text-[#959c97]">
                Períodos de ausência programados
              </p>
            </div>
          </div>
        </div>
        <button className="text-[#929993]" type="button" aria-label="Mais opções">
          <Icon name="more" className="size-[18px]" />
        </button>
      </div>

      {vacations.length === 0 ? (
        <p className="px-5 py-8 text-center text-xs text-[#919994]">
          Nenhuma vaga em férias.
        </p>
      ) : (
        <div className="grid gap-3 p-4 md:grid-cols-3">
          {vacations.map(({ vaga, status }) => (
            <article
              className="rounded-xl border border-amber-100 bg-gradient-to-br from-amber-50/80 to-white p-4"
              key={vaga.number}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-amber-700">
                    Vaga {vaga.number}
                  </span>
                  <strong className="mt-1 block text-xs">{vaga.client?.name}</strong>
                  <span
                    className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[8px] font-bold ${rotulos[status].classe}`}
                  >
                    {rotulos[status].texto}
                  </span>
                </div>
                <button
                  className="grid size-7 place-items-center rounded-md border border-amber-200 bg-white text-amber-700"
                  type="button"
                  aria-label={`Editar férias da vaga ${vaga.number}`}
                  onClick={() => setEditando(vaga.number)}
                >
                  <Icon name="edit" className="size-3" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div>
                  <span className="block text-[8px] font-bold uppercase tracking-wide text-[#9b9f9c]">Saída</span>
                  <strong className="mt-1 block text-[10px]">{formatar(vaga.feriasExit)}</strong>
                </div>
                <Icon name="arrow" className="size-3.5 text-amber-400" />
                <div className="text-right">
                  <span className="block text-[8px] font-bold uppercase tracking-wide text-[#9b9f9c]">Volta</span>
                  <strong className="mt-1 block text-[10px]">{formatar(vaga.feriasReturn)}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editando && (
        <ModalEdit number={editando} onClose={() => setEditando(null)} />
      )}
    </section>
  );
}