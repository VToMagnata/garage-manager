"use client"

import Icon from "@/app/adm/components/Icon";
import Despes from "./SubComp/Despes";
import Mensa from "./SubComp/Mensa";
import Mov from "./SubComp/Mov";
import { useState } from "react";

export default function ReportBuilder() {

  const [reportType, setReportType] = useState({ Controler: "Mov", type: "app", format: "app" });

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

      <form className="space-y-4 p-5">
        <div>
          <label className="mb-1.5 block text-[10px] font-bold text-[#59635d]" htmlFor="report-name">
            Nome do relatório
          </label>
          <input className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 text-xs outline-none placeholder:text-[#a9afab]" id="report-name" type="text" placeholder="Ex.: Ocupação mensal" />
        </div>

        <div>
          <label className="mb-1.5 block text-[10px] font-bold text-[#59635d]" htmlFor="report-type">
            Tipo de relatório
          </label>

          <select value={reportType.Controler} onChange={(e) => setReportType({ ...reportType, Controler: e.target.value })} className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 text-xs text-[#78807b] outline-none" id="report-type">
            <option value="Mov">Movimentação de veículos</option>
            <option value="Mensa">Clientes e mensalistas</option>
            <option value="Despes">Receitas e despesas</option>
          </select>
        </div>

        {reportType.Controler === "Mov" && <Mov />}
        {reportType.Controler === "Mensa" && <Mensa />}
        {reportType.Controler === "Despes" && <Despes />}

        <div>
          <span className="mb-2 block text-[10px] font-bold text-[#59635d]">Formato do arquivo</span>
          <div className="grid grid-cols-2 gap-2">
            <label className={`${reportType.format === "app" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-[#e2e6e2] text-[#78807b]"} flex items-center gap-2 rounded-[9px] border px-3 py-2.5 text-[10px] font-semibold`}>
              <input
                name="format"
                type="radio"
                checked={reportType.format === "app"}
                onChange={() => setReportType({ ...reportType, format: "app" })}
                className="accent-emerald-700"
              />
              APP
            </label>
            <label className={`${reportType.format === "pdf" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-[#e2e6e2] text-[#78807b]"} flex items-center gap-2 rounded-[9px] border px-3 py-2.5 text-[10px] font-semibold`}>
              <input
                name="format"
                type="radio"
                checked={reportType.format === "pdf"}
                onChange={() => setReportType({ ...reportType, format: "pdf" })}
                className="accent-emerald-700"
              />
              PDF
            </label>
          </div>
        </div>

        <button className="flex h-11 w-full items-center justify-center gap-2 rounded-[9px] bg-[#1d654b] text-[10px] font-bold text-white shadow-md shadow-emerald-900/10" type="button">
          <Icon name="file" className="size-3.5" />
          Gerar relatório
        </button>
      </form>
    </aside>
  );
}