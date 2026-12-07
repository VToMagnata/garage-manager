import { useMemo, useState } from "react";
import { useADM_PROPS } from "@/app/adm/store/ADM";
import Icon from "@/app/adm/components/Icon";

const inputClass =
  "h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 text-xs outline-none placeholder:text-[#a9afab] focus:border-[#5d907a]";
const dateClass =
  "h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-2.5 text-[10px] text-[#78807b] outline-none focus:border-[#5d907a] disabled:opacity-60";
const labelClass = "mb-1.5 block text-[10px] font-bold text-[#59635d]";

// "2026-12-25" -> "25/12/2026"
const formatar = (iso: string) => {
  const [ano, mes, dia] = iso.split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : "—";
};

// hoje no formato "AAAA-MM-DD" (horário local)
const hojeLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const Temp = () => {
  const ArrayVagacie = useADM_PROPS((s) => s.ArrayVagacie);
  const addTemporario = useADM_PROPS((s) => s.addTemporario);

  const [vagaNumber, setVagaNumber] = useState("");
  const [valor, setValor] = useState("");
  const [entrada, setEntrada] = useState("");
  const [saida, setSaida] = useState("");
  const [modelo, setModelo] = useState("");
  const [placa, setPlaca] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);

  // vagas sem cliente, ou de cliente que está em férias
  const freeVacancies = useMemo(
    () => ArrayVagacie.filter((v) => !v.client || v.feriasIs),
    [ArrayVagacie]
  );

  const vagaSel = ArrayVagacie.find((v) => v.number === vagaNumber);
  const emFerias = !!vagaSel?.client && vagaSel.feriasIs;

  function escolherVaga(numero: string) {
    setVagaNumber(numero);
    setMsg(null);

    const vaga = ArrayVagacie.find((v) => v.number === numero);
    if (!vaga) return;

    if (vaga.client && vaga.feriasIs) {
      // preenche com a saída e a volta do cliente
      setEntrada(vaga.feriasExit);
      setSaida(vaga.feriasReturn);
    } else {
      setEntrada(hojeLocal());
      setSaida("");
    }
  }

  async function handleRegistrar() {
    if (salvando) return;

    const numero = parseFloat(valor.replace(",", "."));

    if (!vagaSel) {
      setMsg({ ok: false, texto: "Selecione uma vaga." });
      return;
    }
    if (!numero || numero <= 0) {
      setMsg({ ok: false, texto: "Digite um valor maior que zero." });
      return;
    }
    if (!entrada || !saida) {
      setMsg({ ok: false, texto: "Preencha as datas de entrada e saída." });
      return;
    }
    if (saida < entrada) {
      setMsg({ ok: false, texto: "A saída não pode ser antes da entrada." });
      return;
    }
    if (!modelo.trim() || !placa.trim()) {
      setMsg({ ok: false, texto: "Informe o modelo e a placa do carro." });
      return;
    }

    setSalvando(true);
    const res = await addTemporario({
      vagaNumber,
      valor: numero,
      entrada,
      saida,
      modelo: modelo.trim(),
      placa: placa.trim().toUpperCase(),
    });
    setSalvando(false);

    if (!res.ok) {
      setMsg({ ok: false, texto: res.erro });
      return;
    }

    setVagaNumber("");
    setValor("");
    setEntrada("");
    setSaida("");
    setModelo("");
    setPlaca("");
    setMsg({ ok: true, texto: "Ocupação temporária registrada!" });
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className={labelClass} htmlFor="temp-vaga">
          Vaga
        </label>

        <select
          className="h-10 w-full rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 text-xs text-[#78807b] outline-none focus:border-[#5d907a]"
          id="temp-vaga"
          value={vagaNumber}
          onChange={(e) => escolherVaga(e.target.value)}
        >
          <option value="" disabled hidden>
            {freeVacancies.length === 0
              ? "Nenhuma vaga disponível"
              : "Selecione uma vaga"}
          </option>

          {freeVacancies.map((v) => (
            <option key={v.number} value={v.number}>
              {v.number}
              {v.client ? ` — férias de ${v.client.name}` : ""}
            </option>
          ))}
        </select>

        {emFerias && vagaSel && (
          <p className="mt-1.5 text-[10px] text-amber-700">
            Cliente fora de {formatar(vagaSel.feriasExit)} a{" "}
            {formatar(vagaSel.feriasReturn)}. As datas ficam dentro desse período.
          </p>
        )}
      </div>

      <div>
        <label className={labelClass} htmlFor="temp-valor">
          Valor
        </label>

        <div className="flex h-10 items-center rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 focus-within:border-[#5d907a]">
          <span className="mr-2 text-[10px] font-bold text-[#87908a]">R$</span>
          <input
            id="temp-valor"
            className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#a9afab]"
            type="text"
            inputMode="decimal"
            placeholder="Ex.: 100"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass} htmlFor="start-date">
            Entrada
          </label>
          <input
            className={dateClass}
            id="start-date"
            type="date"
            value={entrada}
            min={emFerias ? vagaSel?.feriasExit : undefined}
            max={emFerias ? vagaSel?.feriasReturn : undefined}
            disabled={!vagaSel}
            onChange={(e) => setEntrada(e.target.value)}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="end-date">
            Saída
          </label>
          <input
            className={dateClass}
            id="end-date"
            type="date"
            value={saida}
            min={entrada || (emFerias ? vagaSel?.feriasExit : undefined)}
            max={emFerias ? vagaSel?.feriasReturn : undefined}
            disabled={!vagaSel}
            onChange={(e) => setSaida(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass} htmlFor="temp-modelo">
            Carro
          </label>
          <input
            id="temp-modelo"
            className={inputClass}
            type="text"
            placeholder="Modelo do carro"
            value={modelo}
            onChange={(e) => setModelo(e.target.value)}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="temp-placa">
            Placa
          </label>
          <input
            id="temp-placa"
            className={`${inputClass} font-mono uppercase`}
            type="text"
            placeholder="Placa do carro"
            maxLength={8}
            value={placa}
            onChange={(e) => setPlaca(e.target.value)}
          />
        </div>
      </div>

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
        disabled={salvando}
        onClick={handleRegistrar}
      >
        <Icon name="file" className="size-3.5" />
        {salvando ? "Salvando..." : "Registrar ocupação"}
      </button>
    </div>
  );
};

export default Temp;