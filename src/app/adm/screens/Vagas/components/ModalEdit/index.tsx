"use client";

import Icon from "@/app/adm/components/Icon";
import { useEffect, useState } from "react";
import { useADM_PROPS, type Temporario } from "@/app/adm/store/ADM";
import ModalEditTemporario from "./ModalEditTemporario";

type Data = {
  number: string;
  value: string;
  client: string;
  ferias: boolean;
  exit: string;
  returnDate: string;
};

// hoje no formato "AAAA-MM-DD" (horário local)
const hojeLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// "2026-12-25" -> "25/12/2026"
const formatar = (iso: string) => {
  const [ano, mes, dia] = iso.split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : "—";
};

const dinheiro = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function ModalEdit({
  number,
  onClose,
}: {
  number: string;
  onClose: () => void;
}) {
  const ArrayVacancies = useADM_PROPS((s) => s.ArrayVagacie);
  const setNewData = useADM_PROPS((s) => s.setNewData);
  const ArrayClients = useADM_PROPS((s) => s.ArrayClients);

  const temporarios = useADM_PROPS((s) => s.ArrayTemporarios);
  const loadTemporarios = useADM_PROPS((s) => s.loadTemporarios);
  const removeTemporario = useADM_PROPS((s) => s.removeTemporario);

  // a vaga precisa ser achada ANTES de ser usada lá embaixo
  const vacancy = ArrayVacancies.find((v) => v.number === number);

  const [data, setData] = useState<Data>({
    number: vacancy?.number ?? number,
    value: String(vacancy?.value ?? 0),
    client: vacancy?.client?.id?.toString() ?? "",
    ferias: vacancy?.feriasIs ?? false,
    exit: vacancy?.feriasExit ?? "",
    returnDate: vacancy?.feriasReturn ?? "",
  });

  const [editandoTemp, setEditandoTemp] = useState<Temporario | null>(null);
  const [erroTemp, setErroTemp] = useState("");

  useEffect(() => {
    loadTemporarios();
  }, [loadTemporarios]);

  const daVaga = temporarios
    .filter((t) => t.vagaNumber === number)
    .sort((a, b) => a.entrada.localeCompare(b.entrada));

  // vaga de cliente em férias: o temporário precisa ficar dentro das férias
  const limiteMin =
    vacancy?.client && vacancy.feriasIs ? vacancy.feriasExit : undefined;
  const limiteMax =
    vacancy?.client && vacancy.feriasIs ? vacancy.feriasReturn : undefined;

  async function handleExcluirTemp(t: Temporario) {
    if (!window.confirm(`Excluir a ocupação de ${t.modelo} (${t.placa})?`)) {
      return;
    }

    setErroTemp("");
    const res = await removeTemporario(t.id);
    if (!res.ok) setErroTemp(res.erro);
  }

  function handleSave() {
    const client = ArrayClients.find((c) => String(c.id) === data.client);

    // férias só valem quando a vaga tem cliente
    const emFerias = !!client && data.ferias;

    // sem cliente, a vaga continua ocupada se tiver temporário valendo hoje
    const hoje = hojeLocal();
    const temporarioAtivo = daVaga.some(
      (t) => t.entrada <= hoje && t.saida >= hoje
    );

    setNewData(number, {
      number: data.number,
      value: Number(data.value.replace(",", ".")),
      client,
      busy: !!client || temporarioAtivo,
      feriasIs: emFerias,
      feriasExit: emFerias ? data.exit : "",
      feriasReturn: emFerias ? data.returnDate : "",
    });

    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#101a15]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-6">
      <section
        aria-labelledby="edit-vacancy-title"
        aria-modal="true"
        className="max-h-[95dvh] w-full overflow-y-auto rounded-t-[22px] border border-white/70 bg-white shadow-2xl shadow-emerald-950/25 sm:max-w-[520px] sm:rounded-[22px]"
        role="dialog"
      >
        <header className="flex items-start justify-between border-b border-[#e9eeea] px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e9f3ee] text-[#23654d]">
              <Icon name="parking" className="size-5" />
            </span>

            <div>
              <h2
                className="text-lg font-bold tracking-[-0.03em] text-[#17211c]"
                id="edit-vacancy-title"
              >
                Editar configurações
              </h2>
              <p className="mt-1 text-[10px] text-[#8a938d]">
                Atualize os dados e o vínculo desta vaga.
              </p>
            </div>
          </div>

          <button
            aria-label="Fechar modal"
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#e1e6e2] bg-[#fafbfa] text-[#7c857f]"
            type="button"
            onClick={onClose}
          >
            <Icon name="close" className="size-4" />
          </button>
        </header>

        <form
          className="space-y-5 px-5 py-5 sm:px-6 sm:py-6"
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                className="mb-1.5 block text-[10px] font-bold text-[#59635d]"
                htmlFor="edit-vacancy-number"
              >
                Número da vaga
              </label>

              <div className="flex h-11 items-center rounded-[10px] border border-[#dce3de] bg-[#fafbfa] px-3.5">
                <Icon name="parking" className="mr-2.5 size-4 text-[#7f8a83]" />
                <input
                  id="edit-vacancy-number"
                  className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-[#25332b] outline-none"
                  value={data.number}
                  onChange={(e) => setData({ ...data, number: e.target.value })}
                  required
                  type="text"
                />
              </div>
            </div>

            <div>
              <label
                className="mb-1.5 block text-[10px] font-bold text-[#59635d]"
                htmlFor="edit-vacancy-price"
              >
                Valor mensal
              </label>

              <div className="flex h-11 items-center rounded-[10px] border border-[#dce3de] bg-[#fafbfa] px-3.5">
                <span className="mr-2.5 text-[10px] font-bold text-[#738078]">
                  R$
                </span>
                <input
                  id="edit-vacancy-price"
                  className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-[#25332b] outline-none"
                  value={data.value}
                  onChange={(e) => setData({ ...data, value: e.target.value })}
                  inputMode="decimal"
                  required
                  type="text"
                />
              </div>
            </div>
          </div>

          <div>
            <label
              className="mb-1.5 block text-[10px] font-bold text-[#59635d]"
              htmlFor="edit-vacancy-customer"
            >
              Cliente vinculado
            </label>

            <div className="relative">
              <Icon
                name="users"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#7f8a83]"
              />

              <select
                id="edit-vacancy-customer"
                className="h-11 w-full appearance-none rounded-[10px] border border-[#dce3de] bg-[#fafbfa] pl-10 pr-10 text-xs font-semibold text-[#25332b] outline-none"
                value={data.client}
                onChange={(e) =>
                  setData({
                    ...data,
                    client: e.target.value,
                    ferias: e.target.value ? data.ferias : false,
                  })
                }
              >
                <option value="">Sem cliente</option>

                {ArrayClients.map((client) => (
                  <option key={client.id} value={String(client.id)}>
                    {client.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-[#dce3de] bg-[#fafbfa] p-4">
            <label
              className={`flex items-center gap-3 ${
                data.client ? "cursor-pointer" : "cursor-not-allowed opacity-50"
              }`}
            >
              <input
                type="checkbox"
                checked={data.ferias}
                disabled={!data.client}
                onChange={(e) => setData({ ...data, ferias: e.target.checked })}
                className="size-4 accent-[#1d654b]"
              />

              <span className="text-xs font-bold text-[#25332b]">Férias</span>
            </label>

            {!data.client && (
              <p className="mt-2 text-[10px] text-[#8a938d]">
                Vincule um cliente para ativar as férias desta vaga.
              </p>
            )}

            {data.ferias && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="vacation-start"
                    className="mb-1.5 block text-[10px] font-bold text-[#59635d]"
                  >
                    Dia inicial
                  </label>

                  <input
                    id="vacation-start"
                    type="date"
                    value={data.exit}
                    onChange={(e) => setData({ ...data, exit: e.target.value })}
                    required={data.ferias}
                    className="h-11 w-full rounded-[10px] border border-[#dce3de] bg-white px-3 text-xs text-[#25332b] outline-none focus:border-[#5d907a]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="vacation-end"
                    className="mb-1.5 block text-[10px] font-bold text-[#59635d]"
                  >
                    Dia final
                  </label>

                  <input
                    id="vacation-end"
                    type="date"
                    value={data.returnDate}
                    min={data.exit || undefined}
                    onChange={(e) =>
                      setData({ ...data, returnDate: e.target.value })
                    }
                    required={data.ferias}
                    className="h-11 w-full rounded-[10px] border border-[#dce3de] bg-white px-3 text-xs text-[#25332b] outline-none focus:border-[#5d907a]"
                  />
                </div>
              </div>
            )}
          </div>

          {daVaga.length > 0 && (
            <div className="rounded-xl border border-sky-100 bg-gradient-to-br from-sky-50/70 to-white p-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-lg bg-sky-100 text-sky-700">
                  <Icon name="users" className="size-3.5" />
                </span>
                <div>
                  <h3 className="text-xs font-bold text-[#25332b]">
                    Cliente temporário
                  </h3>
                  <p className="text-[9px] text-[#8a938d]">
                    Ocupação enquanto a vaga está livre
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {daVaga.map((t) => {
                  const hoje = hojeLocal();
                  const agora = t.entrada <= hoje && t.saida >= hoje;

                  return (
                    <div
                      key={t.id}
                      className="rounded-lg border border-sky-100 bg-white p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <strong className="block truncate text-xs text-[#25332b]">
                            {t.modelo}
                          </strong>
                          <span className="font-mono text-[10px] tracking-wider text-[#6f7973]">
                            {t.placa}
                          </span>
                          <span
                            className={`ml-2 rounded-full px-2 py-0.5 text-[8px] font-bold ${
                              agora
                                ? "bg-sky-100 text-sky-700"
                                : "bg-[#eef0ee] text-[#7c857f]"
                            }`}
                          >
                            {agora ? "Em andamento" : "Agendado"}
                          </span>
                        </div>

                        <div className="flex shrink-0 gap-1.5">
                          <button
                            aria-label="Editar datas do temporário"
                            className="grid size-7 place-items-center rounded-md border border-[#dfe5e1] bg-white text-[#28664f]"
                            type="button"
                            onClick={() => {
                              setErroTemp("");
                              setEditandoTemp(t);
                            }}
                          >
                            <Icon name="edit" className="size-3" />
                          </button>

                          <button
                            aria-label="Excluir temporário"
                            className="grid size-7 place-items-center rounded-md border border-rose-100 bg-rose-50 text-rose-600"
                            type="button"
                            onClick={() => handleExcluirTemp(t)}
                          >
                            <Icon name="trash" className="size-3" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-[10px] text-[#59635d]">
                        <span>
                          {formatar(t.entrada)} → {formatar(t.saida)}
                        </span>
                        <strong>{dinheiro(t.valor)}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>

              {erroTemp && (
                <p className="mt-2 text-[11px] font-semibold text-rose-600">
                  {erroTemp}
                </p>
              )}
            </div>
          )}

          <footer className="-mx-5 flex gap-2.5 border-t border-[#e9eeea] bg-[#fafbfa] px-5 py-4 sm:-mx-6 sm:justify-end sm:px-6">
            <button
              className="h-10 flex-1 rounded-[9px] border border-[#dce3de] bg-white px-5 text-[10px] font-bold text-[#6f7973] sm:flex-none"
              type="button"
              onClick={onClose}
            >
              Cancelar
            </button>

            <button
              className="h-10 flex-[1.25] rounded-[9px] bg-[#1d654b] px-5 text-[10px] font-bold text-white shadow-md shadow-emerald-900/15 sm:flex-none"
              type="submit"
            >
              Salvar alterações
            </button>
          </footer>
        </form>
      </section>

      {editandoTemp && (
        <ModalEditTemporario
          temporario={editandoTemp}
          min={limiteMin}
          max={limiteMax}
          onClose={() => setEditandoTemp(null)}
        />
      )}
    </div>
  );
}