"use server";

import type { Vagancie, Client, Despesa, Temporario, Relatorio, NovoRelatorio, RelatorioDados } from "@/app/adm/store/ADM";
import { toVaga, toClient, toDespesa, toTemporario, toRelatorio } from "./Mappers";
import prisma from "@/lib/prisma";
import { getSessionAdmId } from "./Session";

// data de hoje no formato "AAAA-MM-DD", no horário de Brasília
function hojeBR() {
  return new Date().toLocaleDateString("sv-SE", {
    timeZone: "America/Sao_Paulo",
  });
}

const brl = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// "2026-12-25" -> "25/12/2026"
const dataBR = (iso: string) => {
  const [ano, mes, dia] = iso.split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : "—";
};

// BUSCAR só os clientes DO ADMIN LOGADO
export async function listClients(): Promise<Client[]> {
  const admId = await getSessionAdmId();
  if (!admId) return [];

  const clients = await prisma.client.findMany({
    where: { admId },
    include: { vagas: true },
  });
  return clients.map(toClient);
}

// LIGAR cliente a uma vaga e descontar a mensalidade do saldo dele
export async function setClient(number: string, clientId: string) {
  // 1) pega a vaga pra saber o valor da mensalidade
  const vaga = await prisma.vagancie.findUnique({ where: { number } });
  if (!vaga) return { ok: false as const, erro: "Vaga não encontrada." };
  if (vaga.busy) return { ok: false as const, erro: "Vaga já está ocupada." };

  // 2) faz os dois updates juntos (ou salva tudo, ou nada)
  await prisma.$transaction([
    prisma.vagancie.update({
      where: { number },
      data: { clientId, busy: true },
    }),
    prisma.client.update({
      where: { id: clientId },
      data: { money: { decrement: vaga.value } }, // tira a mensalidade do saldo
    }),
  ]);

  return { ok: true as const };
}

// REGISTRAR ocupação temporária de uma vaga livre (ou de cliente em férias)
export async function createTemporario(valor: {
  vagaNumber: string;
  valor: number;
  entrada: string;
  saida: string;
  modelo: string;
  placa: string;
}): Promise<
  | { ok: true; despesa: Despesa; temporario: Temporario; ocupada: boolean }
  | { ok: false; erro: string }
> {
  const admId = await getSessionAdmId();
  if (!admId) {
    return { ok: false, erro: "Administrador não identificado. Faça login novamente." };
  }

  const vaga = await prisma.vagancie.findFirst({
    where: { number: valor.vagaNumber, admId },
  });
  if (!vaga) return { ok: false, erro: "Vaga não encontrada." };

  if (valor.saida < valor.entrada) {
    return { ok: false, erro: "A saída não pode ser antes da entrada." };
  }

  // vaga com cliente só aceita temporário durante as férias dele
  if (vaga.clientId) {
    if (!vaga.feriasIs || !vaga.feriasExit || !vaga.feriasReturn) {
      return { ok: false, erro: "Essa vaga tem cliente e não está de férias." };
    }
    if (valor.entrada < vaga.feriasExit || valor.saida > vaga.feriasReturn) {
      return {
        ok: false,
        erro: "O período precisa ficar dentro das férias do cliente.",
      };
    }
  }

  // não deixa dois temporários no mesmo período da mesma vaga
  const choque = await prisma.temporario.findFirst({
    where: {
      vagaNumber: vaga.number,
      entrada: { lte: valor.saida },
      saida: { gte: valor.entrada },
    },
  });
  if (choque) {
    return { ok: false, erro: "Já existe uma ocupação temporária nesse período." };
  }

  const hoje = hojeBR();
  const ocupada =
    !vaga.clientId && valor.entrada <= hoje && valor.saida >= hoje;

  const criado = await prisma.$transaction(async (tx) => {
    const temp = await tx.temporario.create({
      data: {
        vagaNumber: vaga.number,
        valor: valor.valor,
        entrada: valor.entrada,
        saida: valor.saida,
        modelo: valor.modelo,
        placa: valor.placa,
        admId,
      },
    });

    if (ocupada) {
      await tx.vagancie.update({
        where: { number: vaga.number },
        data: { busy: true },
      });
    }

    const despesa = await tx.despesa.create({
      data: {
        descricao: `Vaga temporária ${vaga.number} - ${valor.modelo} ${valor.placa}`,
        valor: valor.valor,
        tipo: "entrada",
        admId,
      },
    });

    return { temp, despesa };
  });

  return {
    ok: true,
    despesa: toDespesa(criado.despesa),
    temporario: toTemporario(criado.temp),
    ocupada,
  };
}


// BUSCAR só as vagas DO ADMIN LOGADO (já com o cliente de cada uma)
export async function listVagas(): Promise<Vagancie[]> {
  const admId = await getSessionAdmId();
  if (!admId) return [];

  const hoje = hojeBR();

  // vagas com ocupação temporária valendo hoje
  const ativas = await prisma.temporario.findMany({
    where: { admId, entrada: { lte: hoje }, saida: { gte: hoje } },
    select: { vagaNumber: true },
  });
  const ocupadas = [...new Set(ativas.map((t) => t.vagaNumber))];

  // libera as vagas sem cliente cuja ocupação temporária acabou
  await prisma.vagancie.updateMany({
    where: { admId, clientId: null, busy: true, number: { notIn: ocupadas } },
    data: { busy: false },
  });

  // ocupa as vagas sem cliente que têm ocupação temporária hoje
  if (ocupadas.length > 0) {
    await prisma.vagancie.updateMany({
      where: { admId, clientId: null, busy: false, number: { in: ocupadas } },
      data: { busy: true },
    });
  }

  const vagas = await prisma.vagancie.findMany({
    where: { admId },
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

  const clientId = valor.client?.id ?? null;

  const criada = await prisma.$transaction(async (tx) => {
    const nova = await tx.vagancie.create({
      data: {
        number: valor.number,
        busy: valor.busy,
        pago: valor.pago,
        value: valor.value,
        feriasIs: valor.feriasIs,
        feriasExit: valor.feriasExit,
        feriasReturn: valor.feriasReturn,
        admId,
        clientId,
      },
      include: { client: true },
    });

    // se já nasceu com cliente, desconta a mensalidade dele
    if (clientId) {
      await tx.client.update({
        where: { id: clientId },
        data: { money: { decrement: valor.value } },
      });
    }

    return nova;
  });

  return toVaga(criada);
}

// APAGAR vaga
export async function setDeleteVagancie(number: string) {
  await prisma.vagancie.delete({ where: { number } });
}

export async function setNewData(
  number: string,
  changes: Partial<Omit<Vagancie, "client">>,
  clientId?: string | null
) {
  const atual = await prisma.vagancie.findUnique({ where: { number } });
  if (!atual) return;

  // undefined = não mexe no cliente | null = tira o cliente | string = coloca esse cliente
  const mexeuNoCliente = clientId !== undefined;
  const novoClientId = mexeuNoCliente ? clientId : atual.clientId;

  // só desconta se entrou um cliente diferente
  const mudouCliente = !!novoClientId && novoClientId !== atual.clientId;

  // colocou, trocou ou tirou o cliente: a vaga volta a ser "não paga"
  const trocouVinculo = mexeuNoCliente && novoClientId !== atual.clientId;

  const mensalidade = changes.value ?? atual.value;

  // sem cliente não existe férias
  const semCliente = !novoClientId;

  await prisma.$transaction([
    prisma.vagancie.update({
      where: { number },
      data: {
        number: changes.number,
        busy: changes.busy,
        pago: trocouVinculo ? false : changes.pago,
        value: changes.value,
        feriasIs: semCliente ? false : changes.feriasIs,
        feriasExit: semCliente ? "" : changes.feriasExit,
        feriasReturn: semCliente ? "" : changes.feriasReturn,
        ...(mexeuNoCliente && { clientId: novoClientId }),
      },
    }),
    ...(mudouCliente
      ? [
          prisma.client.update({
            where: { id: novoClientId! },
            data: { money: { decrement: mensalidade } },
          }),
        ]
      : []),
  ]);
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
        money: 0,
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
      data: {
        busy: false,
        clientId: null,
        feriasIs: false,
        feriasExit: "",
        feriasReturn: "",
      },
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

// valor positivo soma, negativo desconta (e pagamento vira "entrada")
export async function addMoneyClient(
  clientId: string,
  amount: number
): Promise<Despesa | null> {
  const admId = await getSessionAdmId();

  return prisma.$transaction(async (tx) => {
    const cliente = await tx.client.update({
      where: { id: clientId },
      data: { money: { increment: amount } },
    });

    if (amount <= 0 || !admId) return null;

    const registro = await tx.despesa.create({
      data: {
        descricao: `Mensalidade - ${cliente.name}`,
        valor: amount,
        tipo: "entrada",
        admId,
      },
    });

    return toDespesa(registro);
  });
}

// BUSCAR as movimentações DO ADMIN LOGADO (mais novas primeiro)
export async function listDespesas(): Promise<Despesa[]> {
  const admId = await getSessionAdmId();
  if (!admId) return [];

  const lista = await prisma.despesa.findMany({
    where: { admId },
    orderBy: { data: "desc" },
  });

  return lista.map(toDespesa);
}

// CRIAR uma movimentação (entrada ou saída)
export async function createDespesa(
  valor: Omit<Despesa, "id" | "data">
): Promise<Despesa | null> {
  const admId = await getSessionAdmId();
  if (!admId) return null;

  const criada = await prisma.despesa.create({
    data: {
      descricao: valor.descricao,
      valor: valor.valor,
      tipo: valor.tipo,
      admId,
    },
  });

  return toDespesa(criada);
}

// ajusta o "ocupada" de uma vaga SEM cliente, conforme os temporários de hoje
// devolve o novo valor de busy, ou null se a vaga tem cliente (aí não mexe)
async function sincronizarOcupacao(vagaNumber: string): Promise<boolean | null> {
  const vaga = await prisma.vagancie.findUnique({ where: { number: vagaNumber } });
  if (!vaga || vaga.clientId) return null;

  const hoje = hojeBR();
  const ativa = await prisma.temporario.findFirst({
    where: { vagaNumber, entrada: { lte: hoje }, saida: { gte: hoje } },
  });
  const busy = !!ativa;

  if (vaga.busy !== busy) {
    await prisma.vagancie.update({ where: { number: vagaNumber }, data: { busy } });
  }

  return busy;
}

// BUSCAR os temporários que ainda não acabaram DO ADMIN LOGADO
export async function listTemporarios(): Promise<Temporario[]> {
  const admId = await getSessionAdmId();
  if (!admId) return [];

  const lista = await prisma.temporario.findMany({
    where: { admId, saida: { gte: hojeBR() } },
    orderBy: { entrada: "asc" },
  });

  return lista.map(toTemporario);
}

// ALTERAR as datas de um temporário
export async function updateTemporario(
  id: string,
  entrada: string,
  saida: string
): Promise<
  | { ok: true; temporario: Temporario; busy: boolean | null }
  | { ok: false; erro: string }
> {
  const admId = await getSessionAdmId();
  if (!admId) {
    return { ok: false, erro: "Administrador não identificado. Faça login novamente." };
  }

  const atual = await prisma.temporario.findFirst({
    where: { id, admId },
    include: { vaga: true },
  });
  if (!atual) return { ok: false, erro: "Ocupação temporária não encontrada." };

  if (!entrada || !saida) return { ok: false, erro: "Preencha as duas datas." };
  if (saida < entrada) {
    return { ok: false, erro: "A saída não pode ser antes da entrada." };
  }

  const vaga = atual.vaga;

  // vaga com cliente: o período precisa ficar dentro das férias dele
  if (vaga.clientId) {
    if (!vaga.feriasIs || !vaga.feriasExit || !vaga.feriasReturn) {
      return { ok: false, erro: "Essa vaga tem cliente e não está de férias." };
    }
    if (entrada < vaga.feriasExit || saida > vaga.feriasReturn) {
      return {
        ok: false,
        erro: "O período precisa ficar dentro das férias do cliente.",
      };
    }
  }

  // não pode bater com outro temporário da mesma vaga
  const choque = await prisma.temporario.findFirst({
    where: {
      vagaNumber: atual.vagaNumber,
      id: { not: id },
      entrada: { lte: saida },
      saida: { gte: entrada },
    },
  });
  if (choque) {
    return { ok: false, erro: "Já existe uma ocupação temporária nesse período." };
  }

  const nova = await prisma.temporario.update({
    where: { id },
    data: { entrada, saida },
  });

  const busy = await sincronizarOcupacao(atual.vagaNumber);

  return { ok: true, temporario: toTemporario(nova), busy };
}

// EXCLUIR um temporário (não mexe no financeiro)
export async function deleteTemporario(
  id: string
): Promise<
  | { ok: true; vagaNumber: string; busy: boolean | null }
  | { ok: false; erro: string }
> {
  const admId = await getSessionAdmId();
  if (!admId) {
    return { ok: false, erro: "Administrador não identificado. Faça login novamente." };
  }

  const atual = await prisma.temporario.findFirst({ where: { id, admId } });
  if (!atual) return { ok: false, erro: "Ocupação temporária não encontrada." };

  await prisma.temporario.delete({ where: { id } });

  const busy = await sincronizarOcupacao(atual.vagaNumber);

  return { ok: true, vagaNumber: atual.vagaNumber, busy };
}

// BUSCAR os relatórios salvos DO ADMIN LOGADO (mais novos primeiro)
export async function listRelatorios(): Promise<Relatorio[]> {
  const admId = await getSessionAdmId();
  if (!admId) return [];

  const lista = await prisma.reports.findMany({
    where: { admId },
    orderBy: { createdAt: "desc" },
  });

  return lista.map(toRelatorio);
}

// SALVAR um relatório (só guarda nome, tipo e período; os dados são refeitos ao abrir)
export async function createRelatorio(
  valor: NovoRelatorio
): Promise<Relatorio | null> {
  const admId = await getSessionAdmId();
  if (!admId) return null;

  const criado = await prisma.reports.create({
    data: {
      name: valor.name,
      type: valor.type,
      format: "app",
      filters: { de: valor.de, ate: valor.ate },
      admId,
    },
  });

  return toRelatorio(criado);
}

// APAGAR um relatório salvo (não mexe em nenhum dado do sistema)
export async function deleteRelatorio(id: string) {
  const admId = await getSessionAdmId();
  if (!admId) return;

  await prisma.reports.deleteMany({ where: { id, admId } });
}

// MONTAR os dados de um relatório, sempre refeitos com o que existe AGORA
export async function gerarRelatorio(
  id: string
): Promise<RelatorioDados | null> {
  const admId = await getSessionAdmId();
  if (!admId) return null;

  const registro = await prisma.reports.findFirst({ where: { id, admId } });
  if (!registro) return null;

  const rel = toRelatorio(registro);
  const hoje = hojeBR();
  const de = rel.de || "1970-01-01";
  const ate = rel.ate || "2999-12-31";
  const periodo =
    rel.de && rel.ate
      ? `${dataBR(rel.de)} a ${dataBR(rel.ate)}`
      : `Situação em ${dataBR(hoje)}`;

  // CLIENTES TEMPORÁRIOS que ocuparam vaga no período
  if (rel.type === "Mov") {
    const lista = await prisma.temporario.findMany({
      where: { admId, entrada: { lte: ate }, saida: { gte: de } },
      orderBy: { entrada: "asc" },
    });

    const total = lista.reduce((t, x) => t + x.valor, 0);
    const emAberto = lista.filter((x) => x.saida >= hoje).length;

    return {
      titulo: rel.name,
      subtitulo: `Cliente temporário · ${periodo}`,
      cards: [
        { label: "Total recebido", value: brl(total) },
        { label: "Ocupações", value: String(lista.length) },
        { label: "Em aberto", value: String(emAberto) },
        {
          label: "Média por ocupação",
          value: brl(lista.length ? total / lista.length : 0),
        },
      ],
      linhas: lista.map((x) => ({
        id: x.id,
        descricao: `Vaga ${x.vagaNumber} · ${x.modelo} ${x.placa}`,
        data: `${dataBR(x.entrada)} → ${dataBR(x.saida)}`,
        situacao:
          hoje < x.entrada ? "Agendado" : hoje > x.saida ? "Encerrado" : "Em andamento",
        valor: x.valor,
      })),
    };
  }

  // MENSALISTAS: situação de hoje (não usa período)
  if (rel.type === "Mensa") {
    const clientes = await prisma.client.findMany({
      where: { admId },
      include: { vagas: true },
      orderBy: { name: "asc" },
    });

    const mensalistas = clientes.filter(
      (c) => c.vagas.length > 0 || (c.money ?? 0) < 0
    );
    const emDebito = mensalistas.filter((c) => (c.money ?? 0) < 0);
    const mensalidades = mensalistas.reduce(
      (t, c) => t + c.vagas.reduce((s, v) => s + v.value, 0),
      0
    );
    const emAberto = emDebito.reduce((t, c) => t - (c.money ?? 0), 0);

    return {
      titulo: rel.name,
      subtitulo: `Mensalistas · ${periodo}`,
      cards: [
        { label: "Mensalidades por mês", value: brl(mensalidades) },
        { label: "Mensalistas", value: String(mensalistas.length) },
        { label: "Em débito", value: String(emDebito.length) },
        { label: "Total em aberto", value: brl(emAberto) },
      ],
      linhas: mensalistas.map((c) => ({
        id: c.id,
        descricao: `${c.name} · ${
          c.vagas.length > 0 ? c.vagas.map((v) => v.number).join(", ") : "sem vaga"
        }`,
        data: dataBR(hoje),
        situacao: (c.money ?? 0) < 0 ? "Em débito" : "Em dia",
        valor: c.money ?? 0,
      })),
    };
  }

  // RECEITAS E DESPESAS do período
  const lista = await prisma.despesa.findMany({
    where: {
      admId,
      data: {
        gte: new Date(`${de}T00:00:00-03:00`),
        lte: new Date(`${ate}T23:59:59.999-03:00`),
      },
    },
    orderBy: { data: "desc" },
  });

  const receitas = lista
    .filter((x) => x.tipo === "entrada")
    .reduce((t, x) => t + x.valor, 0);
  const despesas = lista
    .filter((x) => x.tipo !== "entrada")
    .reduce((t, x) => t + x.valor, 0);

  return {
    titulo: rel.name,
    subtitulo: `Receitas e despesas · ${periodo}`,
    cards: [
      { label: "Receitas", value: brl(receitas) },
      { label: "Despesas", value: brl(despesas) },
      { label: "Registros", value: String(lista.length) },
      { label: "Resultado", value: brl(receitas - despesas) },
    ],
    linhas: lista.map((x) => ({
      id: x.id,
      descricao: x.descricao,
      data: x.data.toLocaleString("pt-BR", {
        timeZone: "America/Sao_Paulo",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      situacao: x.tipo === "entrada" ? "Entrada" : "Saída",
      valor: x.tipo === "entrada" ? x.valor : -x.valor,
    })),
  };
}