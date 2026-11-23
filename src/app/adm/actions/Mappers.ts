import type { Client as DbClient, Vagancie as DbVaga } from "@/generated/prisma/client";
import type { Client, Vagancie } from "@/app/adm/store/ADM";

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

// "vagas" é opcional: só vem preenchido se você usar include: { vagas: true }
export function toClient(c: DbClient & { vagas?: DbVaga[] }): Client {
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    cpf: toStr(c.cpf),
    telefone: toStr(c.telefone),
    vagaAssociada: toStr(c.vagas?.[0]?.number),
    carro: { modelo: toStr(c.modelo), placa: toStr(c.placa) },
  };
}

export function toVaga(v: DbVaga & { client: DbClient | null }): Vagancie {
  return {
    number: v.number,
    busy: v.busy,
    pago: v.pago,
    value: toNum(v.value),
    feriasIs: v.feriasIs,
    feriasExit: toStr(v.feriasExit),
    feriasReturn: toStr(v.feriasReturn),
    // aqui já sabemos a vaga: é a própria v.number
    client: v.client
      ? { ...toClient(v.client), vagaAssociada: v.number }
      : undefined,
  };
}