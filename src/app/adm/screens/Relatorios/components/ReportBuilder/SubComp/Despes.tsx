import { useState } from "react";
import Icon from "@/app/adm/components/Icon";
import { useADM_PROPS } from "@/app/adm/store/ADM";

type Tipo = "entrada" | "saida";

const opcoes: { valor: Tipo; titulo: string; descricao: string }[] = [
  { valor: "entrada", titulo: "Entrada", descricao: "Dinheiro vindo" },
  { valor: "saida", titulo: "Saída", descricao: "Dinheiro indo" },
];

const Despes = () => {
  const [tipo, setTipo] = useState<Tipo>("entrada");
  const [valor, setValor] = useState("");
  const [ocorrido, setOcorrido] = useState("");
  const addDespesa = useADM_PROPS((s) => s.addDespesa);
const [salvando, setSalvando] = useState(false);
const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);

async function handleSalvar() {
  if (salvando) return;

  const numero = parseFloat(valor.replace(",", "."));

  if (!numero || numero <= 0) {
    setMsg({ ok: false, texto: "Digite um valor maior que zero." });
    return;
  }
  if (!ocorrido.trim()) {
    setMsg({ ok: false, texto: "Descreva o ocorrido." });
    return;
  }

  setSalvando(true);
  const res = await addDespesa({
    descricao: ocorrido.trim(),
    valor: numero,
    tipo,
  });
  setSalvando(false);

  if (!res.ok) {
    setMsg({ ok: false, texto: res.erro });
    return;
  }

  setValor("");
  setOcorrido("");
  setMsg({ ok: true, texto: "Movimentação registrada!" });
}

  return (
    <div className="flex flex-col gap-4">
      {/* TIPO: ENTRADA OU SAÍDA */}
      <div>
        <span className="mb-1.5 block text-[10px] font-bold text-[#59635d]">
          Tipo
        </span>

        <div className="grid grid-cols-2 gap-3">
          {opcoes.map((op) => {
            const ativo = tipo === op.valor;

            return (
              <label
                key={op.valor}
                className={`flex h-12 cursor-pointer items-center gap-2.5 rounded-[10px] border px-3 ${
                  ativo
                    ? "border-[#9fdcc0] bg-[#eafaf3]"
                    : "border-[#dfe4e0] bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="tipo-despesa"
                  value={op.valor}
                  checked={ativo}
                  onChange={() => setTipo(op.valor)}
                  className="accent-[#1d654b]"
                />
                <div className="leading-tight">
                  <span
                    className={`block text-[11px] font-bold ${
                      ativo ? "text-[#1d654b]" : "text-[#59635d]"
                    }`}
                  >
                    {op.titulo}
                  </span>
                  <span className="block text-[9px] text-[#8a938d]">
                    {op.descricao}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* VALOR */}
      <div>
        <label
          className="mb-1.5 block text-[10px] font-bold text-[#59635d]"
          htmlFor="despesa-valor"
        >
          {tipo === "entrada" ? "Valor recebido" : "Valor a pagar"}
        </label>

        <div className="flex h-10 items-center rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 focus-within:border-[#5d907a]">
          <span className="mr-2 text-[10px] font-bold text-[#87908a]">R$</span>
          <input
            id="despesa-valor"
            className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#a9afab]"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />
        </div>
      </div>

      {/* OCORRIDO */}
      <div>
        <label
          className="mb-1.5 block text-[10px] font-bold text-[#59635d]"
          htmlFor="despesa-ocorrido"
        >
          Ocorrido
        </label>

        <textarea
          id="despesa-ocorrido"
          className="min-h-24 w-full resize-none rounded-[9px] border border-[#dfe4e0] bg-[#fafbfa] px-3 py-2.5 text-xs outline-none placeholder:text-[#a9afab] focus:border-[#5d907a]"
          placeholder="Ex.: Conserto do portão da garagem"
          value={ocorrido}
          onChange={(e) => setOcorrido(e.target.value)}
          maxLength={300}
        />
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
  onClick={handleSalvar}
>
  <Icon name="file" className="size-3.5" />
  {salvando ? "Salvando..." : "Registrar movimentação"}
</button>
    </div>
  );
};

export default Despes;