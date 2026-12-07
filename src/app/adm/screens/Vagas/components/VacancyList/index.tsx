
"use client";

import Icon from "@/app/adm/components/Icon";
import ModalEdit from "../ModalEdit";
import { useEffect, useState } from "react";
import { useADM_PROPS, type Vagancie } from "@/app/adm/store/ADM";

// hoje no formato "AAAA-MM-DD" (horário local)
const hojeLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// texto e cor da etiqueta de disponibilidade
function statusDaVaga(v: Vagancie, temporario: boolean) {
  if (temporario) {
    return { texto: "Temporário", classe: "bg-sky-50 text-sky-700 ring-sky-100" };
  }
  if (v.feriasIs) {
    return { texto: "Em férias", classe: "bg-amber-50 text-amber-700 ring-amber-100" };
  }
  if (v.busy) {
    return { texto: "Ocupada", classe: "bg-rose-50 text-rose-600 ring-rose-100" };
  }
  return { texto: "Disponível", classe: "bg-emerald-50 text-emerald-700 ring-emerald-100" };
}

export default function VacancyList() {
  const ArrayVacancies = useADM_PROPS((s) => s.ArrayVagacie);
  const setDeleteVagancie = useADM_PROPS((s) => s.setDeleteVagancie);
  const temporarios = useADM_PROPS((s) => s.ArrayTemporarios);
const loadTemporarios = useADM_PROPS((s) => s.loadTemporarios);

useEffect(() => {
  loadTemporarios();
}, [loadTemporarios]);

const hoje = hojeLocal();
const temporarioAtivo = (numero: string) =>
  temporarios.some(
    (t) => t.vagaNumber === numero && t.entrada <= hoje && t.saida >= hoje
  );

  const [openModal, setOpenModal] = useState(false);
  const [numero, setNumero] = useState("");

  return (
    <section className="overflow-hidden rounded-[17px] border border-[#e0e5e0] bg-white shadow-sm shadow-emerald-950/5">
      <div className="flex flex-col gap-4 border-b border-[#edf0ed] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold">Vagas existentes</h2>
          <p className="mt-1 text-[10px] text-[#959c97]">
            {ArrayVacancies.length} vagas cadastradas no estacionamento
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-[#e2e6e2] bg-[#fafbfa] px-3 sm:w-52">
            <Icon name="search" className="size-3.5 text-[#9ba29d]" />
            <input
              className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-[#a5aba7]"
              type="search"
              placeholder="Buscar vaga..."
            />
          </label>

          <button
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#e2e6e2] bg-white text-[#79827c]"
            type="button"
            aria-label="Filtrar vagas"
          >
            <Icon name="filter" className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="bg-[#fafbf9] text-[9px] font-bold uppercase tracking-[0.08em] text-[#969d98]">
              <th className="px-5 py-3 text-left">Vaga</th>
              <th className="px-4 py-3 text-center">Disponibilidade</th>
              <th className="px-4 py-3 text-center">Mensalidade</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-5 py-3 text-right">Ações</th>
            </tr>
          </thead>

          <tbody>
            {ArrayVacancies.map((v) => (
              <tr
                className="border-t border-[#eff1ef] text-[11px] transition-colors hover:bg-[#fafcfb]"
                key={v.number}
              >
                <td className="px-5 py-3.5 align-middle">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-lg bg-[#edf4f0] font-bold text-[#2b654e]">
                      P
                    </span>
                    <strong>{v.number}</strong>
                  </div>
                </td>

<td className="px-4 py-3.5 text-center align-middle">
  <span
    className={`inline-flex items-center justify-center rounded-full px-2.5 py-1 text-[9px] font-bold ring-1 ${
      statusDaVaga(v, temporarioAtivo(v.number)).classe
    }`}
  >
    {statusDaVaga(v, temporarioAtivo(v.number)).texto}
  </span>
</td>

                <td className="px-4 py-3.5 text-center align-middle font-semibold">
                  R$ {v.value}
                </td>

                <td className="px-4 py-3.5 text-center align-middle">
                  <span
                    className={`inline-flex items-center justify-center rounded-full px-2.5 py-1 text-[9px] font-bold ring-1 ${
                      v.pago
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
                        : "bg-rose-50 text-rose-600 ring-rose-100"
                    }`}
                  >
                    {v.pago ? "Pago" : "Não pago"}
                  </span>
                </td>

                <td className="px-5 py-3.5 align-middle">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#dfe5e1] bg-white px-3 text-[10px] font-bold text-[#28664f] shadow-sm"
                      type="button"
                      onClick={() => {
                        setNumero(v.number);
                        setOpenModal(true);
                      }}
                    >
                      <Icon name="edit" className="size-3" />
                      Editar
                    </button>

                    <button
                      className="grid size-8 cursor-pointer place-items-center rounded-lg border border-rose-100 bg-rose-50 text-rose-600"
                      type="button"
                      aria-label={`Apagar vaga ${v.number}`}
                      onClick={() => setDeleteVagancie(v.number)}
                    >
                      <Icon name="trash" className="size-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-[#edf0ed] px-5 py-3.5 text-[9px] text-[#969d98]">
        <span>Mostrando {ArrayVacancies.length} vagas</span>

        <div className="flex gap-1">
          <button
            className="grid size-7 place-items-center rounded-md border border-[#e3e7e3] text-[#a0a6a2]"
            type="button"
          >
            ‹
          </button>

          <button
            className="grid size-7 place-items-center rounded-md bg-[#1d654b] font-bold text-white"
            type="button"
          >
            1
          </button>

          <button
            className="grid size-7 place-items-center rounded-md border border-[#e3e7e3] text-[#68716c]"
            type="button"
          >
            2
          </button>

          <button
            className="grid size-7 place-items-center rounded-md border border-[#e3e7e3] text-[#68716c]"
            type="button"
          >
            3
          </button>

          <button
            className="grid size-7 place-items-center rounded-md border border-[#e3e7e3] text-[#68716c]"
            type="button"
          >
            ›
          </button>
        </div>
      </div>

      {openModal && (
        <ModalEdit
          number={numero}
          onClose={() => setOpenModal(false)}
        />
      )}
    </section>
  );
}
