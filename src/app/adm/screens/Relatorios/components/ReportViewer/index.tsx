"use client";

export default function ReportViewer() {
  return (
    <section className="overflow-hidden rounded-[17px] border border-[#dce5df] bg-white shadow-sm shadow-emerald-950/5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#edf0ed] px-5 py-4">
        <div>
          <h3 className="text-sm font-bold tracking-[-0.02em]">
            Visualização do relatório
          </h3>

          <p className="mt-0.5 text-[10px] text-[#919994]">
            Resumo das informações
          </p>
        </div>

        <div className="flex gap-2">
          <div className="flex h-9 items-center rounded-[9px] bg-[#1d654b] px-3 text-[10px] font-bold text-white">
            Baixar PDF
          </div>

          <div className="flex h-9 items-center rounded-[9px] border border-[#dfe4e0] bg-white px-3 text-[10px] font-bold text-[#747d77]">
            Fechar
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
        {["Total", "Registros", "Pendentes", "Resultado"].map((item) => (
          <div
            key={item}
            className="rounded-[11px] border border-[#e6ebe7] bg-[#fafbfa] px-3 py-2.5"
          >
            <p className="text-[10px] text-[#919994]">{item}</p>
            <p className="mt-0.5 text-sm font-bold">—</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto px-5 pb-5">
        <table className="w-full min-w-[520px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#e6ebe7] text-[10px] text-[#919994]">
              <th className="px-2 py-2 font-bold">Descrição</th>
              <th className="px-2 py-2 font-bold">Data</th>
              <th className="px-2 py-2 font-bold">Situação</th>
              <th className="px-2 py-2 font-bold">Valor</th>
            </tr>
          </thead>

          <tbody>
            <tr className="border-b border-[#f0f2f0]">
              <td
                colSpan={4}
                className="px-2 py-8 text-center text-xs text-[#919994]"
              >
                Os dados do relatório aparecerão aqui.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}