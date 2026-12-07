"use client";

import Icon from "@/app/adm/components/Icon";
import Despes from "./SubComp/Despes";
import Mensa from "./SubComp/Mensa";
import Temp from "./SubComp/Temp";
import { useEffect, useState } from "react";
import { useADM_PROPS, type Relatorio } from "@/app/adm/store/ADM";

const dateClass =
  "h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-2.5 text-[10px] text-[#78807b] outline-none focus:border-[#5d907a]";
const labelClass = "mb-1.5 block text-[10px] font-bold text-[#59635d]";

// "AAAA-MM-DD" no horário local
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function ReportBuilder() {
  const addRelatorio = useADM_PROPS((s) => s.addRelatorio);

  const [tipo, setTipo] = useState<Relatorio["type"]>("Mov");
  const [nome, setNome] = useState("");
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");
  const [gerando, setGerando] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);

  // período padrão: do dia 1 até hoje (feito aqui pra não dar diferença entre servidor e navegador)
  useEffect(() => {
    const hoje = new Date();
    setDe(iso(new Date(hoje.getFullYear(), hoje.getMonth(), 1)));
    setAte(iso(hoje));
  }, []);

  async function handleGerar() {
    if (gerando) return;

    if (!nome.trim()) {
      setMsg({ ok: false, texto: "Dê um nome ao relatório." });
      return;
    }

    if (tipo !== "Mensa") {
      if (!de || !ate) {
        setMsg({ ok: false, texto: "Preencha o período." });
        return;
      }
      if (ate < de) {
        setMsg({ ok: false, texto: "A data final não pode ser antes da inicial." });
        return;
      }
    }

    setMsg(null);
    setGerando(true);
    const res = await addRelatorio({
      name: nome.trim(),
      type: tipo,
      de: tipo === "Mensa" ? "" : de,
      ate: tipo === "Mensa" ? "" : ate,
    });
    setGerando(false);

    if (!res.ok) {
      setMsg({ ok: false, texto: res.erro });
      return;
    }

    setNome("");
    setMsg({ ok: true, texto: "Relatório gerado! Veja em Relatórios gerados." });
  }

  return (
    <aside className="h-fit overflow-hidden rounded-[17px] border border-[#dce5df] bg-white shadow-sm shadow-emerald-950/5">
      <div className="bg-gradient-to-br from-[#263d34] to-[#172a22] px-5 py-6 text-white">
        <span className="mb-4 grid size-10 place-items-center rounded-xl bg-white/10">
          <Icon name="file" className="size-5" />
        </span>
        <h2 className="text-lg font-bold tracking-[-0.03em]">Criar relatório</h2>
        <p className="mt-1.5 text-[11px] leading-relaxed text-white/60">
          Escolha o tipo de relatório, o período e os dados que deseja incluir.
        </p>
      </div>

      <form className="space-y-4 p-5" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className={labelClass} htmlFor="report-name">
            Nome do relatório
          </label>
          <input
            className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 text-xs outline-none placeholder:text-[#a9afab] focus:border-[#5d907a]"
            id="report-name"
            type="text"
            placeholder="Ex.: Ocupação mensal"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="report-type">
            Tipo de relatório
          </label>

          <select
            value={tipo}
            onChange={(e) => {
              setTipo(e.target.value as Relatorio["type"]);
              setMsg(null);
            }}
            className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 text-xs text-[#78807b] outline-none"
            id="report-type"
          >
            <option value="Mov">Cliente temporário</option>
            <option value="Mensa">Mensalistas</option>
            <option value="Despes">Receitas e despesas</option>
          </select>
        </div>

        {tipo === "Mov" && <Temp />}
        {tipo === "Mensa" && <Mensa />}
        {tipo === "Despes" && <Despes />}

        {/* GERAR RELATÓRIO */}
        <div className="space-y-3 border-t border-[#edf0ed] pt-4">
          <div>
            <h3 className="text-xs font-bold text-[#25332b]">Gerar relatório</h3>
            <p className="mt-0.5 text-[10px] text-[#8a938d]">
              Cria o relatório de &quot;
              {tipo === "Mov"
                ? "Cliente temporário"
                : tipo === "Mensa"
                  ? "Mensalistas"
                  : "Receitas e despesas"}
              &quot; com o que existe no sistema.
            </p>
          </div>

          {tipo === "Mensa" ? (
            <p className="rounded-[9px] bg-[#f3f6f4] px-3 py-2 text-[10px] text-[#68716c]">
              Mensalistas mostra a situação de hoje, então não usa período.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass} htmlFor="report-de">
                  De
                </label>
                <input
                  id="report-de"
                  className={dateClass}
                  type="date"
                  value={de}
                  max={ate || undefined}
                  onChange={(e) => setDe(e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="report-ate">
                  Até
                </label>
                <input
                  id="report-ate"
                  className={dateClass}
                  type="date"
                  value={ate}
                  min={de || undefined}
                  onChange={(e) => setAte(e.target.value)}
                />
              </div>
            </div>
          )}

          {msg && (
            <p
              className={`text-[11px] font-semibold ${
                msg.ok ? "text-[#1d654b]" : "text-rose-600"
              }`}
            >
              {msg.texto}
            </p>
          )}

          <button
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[9px] bg-[#1d654b] text-[10px] font-bold text-white shadow-md shadow-emerald-900/10 disabled:opacity-60"
            type="button"
            disabled={gerando}
            onClick={handleGerar}
          >
            <Icon name="file" className="size-3.5" />
            {gerando ? "Gerando..." : "Gerar relatório"}
          </button>
        </div>
      </form>
    </aside>
  );
}