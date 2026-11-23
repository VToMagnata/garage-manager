const Mov = () => {
    return (
        <div className="flex flex-col gap-4">
        <div>

        

          <label className="mb-1.5 block text-[10px] font-bold text-[#59635d]" htmlFor="report-type">
            Vaga
          </label>
          <select className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 text-xs text-[#78807b] outline-none" id="report-type">
            <option value="Mov">Vagas</option>
          </select>
        </div>

                <div>
          <label className="mb-1.5 block text-[10px] font-bold text-[#59635d]" htmlFor="report-name">
            Valor
          </label>
          <input className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 text-xs outline-none placeholder:text-[#a9afab]" id="report-name" type="text" placeholder="Ex.: 100" />
        </div>

        <div className="grid grid-cols-2 gap-3">
  <div>
    <label className="mb-1.5 block text-[10px] font-bold text-[#59635d]" htmlFor="start-date">Entrada</label>
    <input className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-2.5 text-[10px] text-[#78807b] outline-none" id="start-date" type="date" />
  </div>
  <div>
    <label className="mb-1.5 block text-[10px] font-bold text-[#59635d]" htmlFor="end-date">Saida</label>
    <input className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-2.5 text-[10px] text-[#78807b] outline-none" id="end-date" type="date" />
  </div>
</div>
                            <div className="grid grid-cols-2 gap-2">
          <label className="mb-1.5 block text-[10px] font-bold text-[#59635d]" htmlFor="report-name">
            Carro
                     <input className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 text-xs outline-none placeholder:text-[#a9afab]" id="report-name" type="text" placeholder="Ex.: Ocupação mensal" />
          </label>
                    <label className="mb-1.5 block text-[10px] font-bold text-[#59635d]" htmlFor="report-name">
            Placa
                     <input className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 text-xs outline-none placeholder:text-[#a9afab]" id="report-name" type="text" placeholder="Ex.: Ocupação mensal" />
          </label>
 
        </div>
        
        </div>
    )
}

export default Mov