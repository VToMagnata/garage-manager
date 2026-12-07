"use client";

import { useState } from "react";
import Icon from "@/app/adm/components/Icon";
import { useADM_PROPS, type Temporario } from "@/app/adm/store/ADM";

const dateClass =
  "h-11 w-full rounded-[10px] border border-[#dce3de] bg-white px-3 text-xs text-[#25332b] outline-none focus:border-[#5d907a]";
const labelClass = "mb-1.5 block text-[10px] font-bold text-[#59635d]";

export default function ModalEditTemporario({
  temporario,
  min,
  max,
  onClose,
}: {
  temporario: Temporario;
  min?: string;
  max?: string;
  onClose: () => void;
}) {
  const updateTemporario = useADM_PROPS((s) => s.updateTemporario);

  const [entrada, setEntrada] = useState(temporario.entrada);
  const [saida, setSaida] = useState(temporario.saida);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSave() {
    if (salvando) return;

    if (!entrada || !saida) {
      setErro("Preencha as duas datas.");
      return;
    }
    if (saida < entrada) {
      setErro("A saída não pode ser antes da entrada.");
      return;
    }

    setErro("");
    setSalvando(true);
    const res = await updateTemporario(temporario.id, entrada, saida);
    setSalvando(false);

    if (!res.ok) {
      setErro(res.erro);
      return;
    }

    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#101a15]/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="edit-temp-title"
        aria-modal="true"
        className="w-full max-w-[380px] overflow-hidden rounded-[18px] border border-white/70 bg-white shadow-2xl shadow-emerald-950/25"
        role="dialog"
      >
        <header className="flex items-start justify-between border-b border-[#e9eeea] px-5 py-4">
          <div>
            <h2
              className="text-sm font-bold tracking-[-0.02em] text-[#17211c]"
              id="edit-temp-title"
            >
              Alterar período
            </h2>
            <p className="mt-0.5 text-[10px] text-[#8a938d]">
              {temporario.modelo} · {temporario.placa}
            </p>
          </div>

          <button
            aria-label="Fechar"
            className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#e1e6e2] bg-[#fafbfa] text-[#7c857f]"
            type="button"
            onClick={onClose}
          >
            <Icon name="close" className="size-4" />
          </button>
        </header>

        <div className="space-y-4 px-5 py-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} htmlFor="temp-edit-entrada">
                Entrada
              </label>
              <input
                id="temp-edit-entrada"
                className={dateClass}
                type="date"
                value={entrada}
                min={min}
                max={max}
                onChange={(e) => setEntrada(e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="temp-edit-saida">
                Saída
              </label>
              <input
                id="temp-edit-saida"
                className={dateClass}
                type="date"
                value={saida}
                min={entrada || min}
                max={max}
                onChange={(e) => setSaida(e.target.value)}
              />
            </div>
          </div>

          {erro && <p className="text-[11px] font-semibold text-rose-600">{erro}</p>}
        </div>

        <footer className="flex gap-2.5 border-t border-[#e9eeea] bg-[#fafbfa] px-5 py-4">
          <button
            className="h-10 flex-1 rounded-[9px] border border-[#dce3de] bg-white px-5 text-[10px] font-bold text-[#6f7973]"
            type="button"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            className="h-10 flex-[1.25] rounded-[9px] bg-[#1d654b] px-5 text-[10px] font-bold text-white shadow-md shadow-emerald-900/15 disabled:opacity-60"
            type="button"
            disabled={salvando}
            onClick={handleSave}
          >
            {salvando ? "Salvando..." : "Salvar datas"}
          </button>
        </footer>
      </section>
    </div>
  );
}