"use client";

export default function ReportHistory() {
  return (
    <div className="space-y-[18px]">
      <section className="overflow-hidden rounded-[17px] border border-[#dce5df] bg-white shadow-sm shadow-emerald-950/5">
        <div className="border-b border-[#edf0ed] px-5 py-4">
          <h3 className="text-sm font-bold tracking-[-0.02em]">
            Relatórios gerados
          </h3>

          <p className="mt-0.5 text-[10px] text-[#919994]">
            Abra de novo quando quiser: ele é refeito com os dados de agora.
          </p>
        </div>

        <div className="px-5 py-8 text-center">
          <p className="text-xs text-[#919994]">
            Nenhum relatório gerado ainda.
          </p>
        </div>
      </section>
    </div>
  );
}