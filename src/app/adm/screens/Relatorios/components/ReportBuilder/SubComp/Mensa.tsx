import { useState } from "react";
import { useADM_PROPS } from "@/app/adm/store/ADM";
import Icon from "@/app/adm/components/Icon";

const dinheiro = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const Mensa = () => {
  const arrayClients = useADM_PROPS((s) => s.ArrayClients);
  const setMoneyClient = useADM_PROPS((s) => s.setMoneyClient);
  const checkPayment = useADM_PROPS((s) => s.checkPayment);

  async function handlePagar() {
  const valor = parseFloat(valorPago.replace(",", "."));

  if (!clienteId || !valor || valor <= 0) return;

  // 1) soma o pagamento no saldo
  const res = await setMoneyClient(clienteId, valor);
  if (!res.ok) return;
    
  // 2) confere se ficou em dia (marca "pago" nas vagas)
  await checkPayment(clienteId);

  setValorPago("");
}

  // guarda só o id e busca o cliente na lista (assim o saldo sempre fica atualizado)
  const [clienteId, setClienteId] = useState("");
  const [valorPago, setValorPago] = useState("");

  const clienteSelecionado =
    arrayClients.find((c) => c.id === clienteId) ?? null;

  const saldo = clienteSelecionado?.money ?? 0;
  const devendo = saldo < 0;

  return (
    <div className="flex flex-col gap-4">
      {/* CLIENTE */}
      <div>
        <label
          className="mb-1.5 block text-[10px] font-bold text-[#59635d]"
          htmlFor="report-client"
        >
          Cliente
        </label>

        <select
          className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 text-xs text-[#78807b] outline-none focus:border-[#5d907a]"
          id="report-client"
          value={clienteId}
          onChange={(e) => setClienteId(e.target.value)}
        >
          <option value="" disabled hidden>
            {arrayClients.length === 0
              ? "Nenhum cliente disponível"
              : "Selecione um cliente"}
          </option>

          {arrayClients.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </div>

      {/* CARDS: DIVIDENDO E VAGAS */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-[12px] border border-[#dfe4e0] bg-[#fafbfa] p-3">
          <span className="block text-[10px] font-bold text-[#59635d]">
            Dividendo
          </span>
          <p
            className={`mt-2 text-lg font-bold tracking-[-0.03em] ${
              devendo ? "text-rose-600" : "text-[#1d654b]"
            }`}
          >
            {dinheiro(saldo)}
          </p>
          <span className="mt-0.5 block text-[10px] text-[#8a938d]">
            {devendo ? "Cliente devendo" : "Em dia"}
          </span>
        </div>

        <div className="rounded-[12px] border border-[#dfe4e0] bg-[#fafbfa] p-3">
          <span className="block text-[10px] font-bold text-[#59635d]">
            Vagas ocupadas
          </span>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {clienteSelecionado && clienteSelecionado.vagas.length > 0 ? (
              clienteSelecionado.vagas.map((v) => (
                <span
                  key={v.number}
                  className="rounded-md bg-[#e9f3ee] px-2 py-1 text-[11px] font-bold text-[#23654d]"
                >
                  {v.number}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-[#a9afab]">
                Nenhuma vaga
              </span>
            )}
          </div>
        </div>
      </div>

      {/* VALOR PAGO */}
      <div>
        <label
          className="mb-1.5 block text-[10px] font-bold text-[#59635d]"
          htmlFor="valor-pago"
        >
          Valor pago
        </label>

        <div className="flex h-10 items-center rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 focus-within:border-[#5d907a]">
          <span className="mr-2 text-[10px] font-bold text-[#87908a]">R$</span>
          <input
            id="valor-pago"
            className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#a9afab]"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={valorPago}
            onChange={(e) => setValorPago(e.target.value)}
          />
        </div>
      </div>
      
        <button className="flex h-11 w-full items-center justify-center gap-2 rounded-[9px] bg-[#1d654b] text-[10px] font-bold text-white shadow-md shadow-emerald-900/10" type="button"
        onClick={handlePagar}
        >
          <Icon name="file" className="size-3.5" />
          Registrar pagamento
        </button>
    </div>
  );
};

export default Mensa;