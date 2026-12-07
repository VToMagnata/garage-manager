import type { Client as DbClient, Vagancie as DbVaga, Despesa as DbDespesa, Temporario as DbTemporario, Reports as DbReports } from "@/generated/prisma/client";
import type { Client, Vagancie, Despesa, Temporario, Relatorio } from "@/app/adm/store/ADM";

// qualquer coisa -> string ("" se for null/undefined; Date vira "AAAA-MM-DD")
const toStr = (v: unknown): string => {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v);
};

// number ou Decimal do Prisma -> number
const toNum = (v: unknown): number => {
  if (v == null) return 0;
  if (typeof v === "object" && "toNumber" in v) {
    return (v as { toNumber: () => number }).toNumber();
  }
  return Number(v);
};

// vaga "pura", sem cliente dentro (evita um dentro do outro pra sempre)
function toVagaBase(v: DbVaga): Vagancie {
  return {
    number: v.number,
    busy: v.busy,
    pago: v.pago,
    value: toNum(v.value),
    feriasIs: v.feriasIs,
    feriasExit: toStr(v.feriasExit),
    feriasReturn: toStr(v.feriasReturn),
    client: undefined,
  };
}

// "vagas" é opcional: só vem preenchido se você usar include: { vagas: true }
export function toClient(c: DbClient & { vagas?: DbVaga[] }): Client {
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    cpf: toStr(c.cpf),
    telefone: toStr(c.telefone),
    money: toNum(c.money),
    vagas: (c.vagas ?? []).map(toVagaBase),
    carro: { modelo: toStr(c.modelo), placa: toStr(c.placa) },
  };
}

export function toVaga(v: DbVaga & { client: DbClient | null }): Vagancie {
  return {
    ...toVagaBase(v),
    client: v.client ? toClient(v.client) : undefined,
  };
}

export function toDespesa(d: DbDespesa): Despesa {
  return {
    id: d.id,
    descricao: d.descricao,
    valor: d.valor,
    tipo: d.tipo === "entrada" ? "entrada" : "saida",
    data: d.data.toISOString(),
  };
}

export function toTemporario(t: DbTemporario): Temporario {
  return {
    id: t.id,
    vagaNumber: t.vagaNumber,
    valor: t.valor,
    entrada: t.entrada,
    saida: t.saida,
    modelo: t.modelo,
    placa: t.placa,
  };
}

export function toRelatorio(r: DbReports): Relatorio {
  const f = (r.filters ?? {}) as Record<string, unknown>;

  return {
    id: r.id,
    name: r.name,
    type: r.type === "Mensa" || r.type === "Despes" ? r.type : "Mov",
    de: typeof f.de === "string" ? f.de : "",
    ate: typeof f.ate === "string" ? f.ate : "",
    createdAt: r.createdAt.toISOString(),
  };
}