"use server";

import type { Vagancie, Client } from "@/app/adm/store/ADM";
import prisma from "@/lib/prisma";
import { toVaga, toClient } from "./Mappers";

// BUSCAR todos os clientes
export async function listClients(): Promise<Client[]> {
  const clients = await prisma.client.findMany({
    include: { vagas: true },
  });
  return clients.map(toClient);
}

// LIGAR cliente a uma vaga (agora é a vaga que guarda o clientId)
export async function setClient(number: string, clientId: string) {
  await prisma.vagancie.update({
    where: { number },
    data: { clientId, busy: true },
  });
}

// BUSCAR ID DO ADMINISTRADOR
export async function getAdmId(email: string): Promise<string | null> {
  const adm = await prisma.aDM.findUnique({
    where: {
      email,
    },
    select: {
      id: true,
    },
  });

  return adm?.id ?? null;
}

// BUSCAR todas as vagas (já com o cliente de cada uma)
export async function listVagas(): Promise<Vagancie[]> {
  const vagas = await prisma.vagancie.findMany({
    include: { client: true },
  });

  return vagas.map(toVaga);
}

// CRIAR vaga (agora precisa do admId)
export async function setNewVagancie(
  valor: Vagancie,
  admId: string
): Promise<Vagancie | null> {
  const existe = await prisma.vagancie.findUnique({
    where: { number: valor.number },
  });
  if (existe) return null;

  const criada = await prisma.vagancie.create({
    data: {
      number: valor.number,
      busy: valor.busy,
      pago: valor.pago,
      value: valor.value,
      feriasIs: valor.feriasIs,
      feriasExit: valor.feriasExit,
      feriasReturn: valor.feriasReturn,
      admId,
      clientId: valor.client?.id ?? null,
    },
    include: { client: true },
  });

  return toVaga(criada);
}

// APAGAR vaga
export async function setDeleteVagancie(number: string) {
  await prisma.vagancie.delete({ where: { number } });
}

// MUDAR só alguns campos da vaga
export async function setNewData(number: string, changes: Partial<Vagancie>) {
  await prisma.vagancie.update({
    where: { number },
    data: {
      number: changes.number,
      busy: changes.busy,
      pago: changes.pago,
      value: changes.value,
      feriasIs: changes.feriasIs,
      feriasExit: changes.feriasExit,
      feriasReturn: changes.feriasReturn,
      // se "client" veio no changes: liga o novo ou solta (null)
      ...("client" in changes && {
        clientId: changes.client ? changes.client.id : null,
      }),
    },
  });
}

// CRIAR um cliente (agora precisa de password e admId)
export async function createNewClient(valor: {
  name: string;
  email: string;
  password: string;
  cpf: string;
  telefone: string;
  carro: { modelo: string; placa: string };
  admId: string;
}) {
  try {
    const novo = await prisma.client.create({
      data: {
        name: valor.name,
        email: valor.email,
        password: valor.password,
        cpf: valor.cpf,
        telefone: valor.telefone,
        modelo: valor.carro.modelo,
        placa: valor.carro.placa,
        admId: valor.admId,
      },
    });
    return { ok: true as const, id: novo.id };
  } catch (e) {
    // P2002 = valor único repetido (e-mail ou CPF já existem)
    if ((e as { code?: string }).code === "P2002") {
      return { ok: false as const, erro: "E-mail ou CPF já cadastrado." };
    }
    return { ok: false as const, erro: "Não foi possível salvar o cliente." };
  }
}

// APAGAR cliente (e liberar TODAS as vagas dele)
export async function deleteClient(id: string) {
  await prisma.$transaction([
    prisma.vagancie.updateMany({
      where: { clientId: id },
      data: { busy: false, clientId: null },
    }),
    prisma.client.delete({ where: { id } }),
  ]);
}

// EDITAR cliente
export async function updateClient(id: string, valor: Client) {
  await prisma.client.update({
    where: { id },
    data: {
      name: valor.name,
      email: valor.email,
      cpf: valor.cpf,
      telefone: valor.telefone,
      modelo: valor.carro.modelo,
      placa: valor.carro.placa,
    },
  });
}