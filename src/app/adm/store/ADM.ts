import { create } from "zustand";
import * as db from "@/app/adm/actions/Fun-PRIS";

// TIPAGENS

export type Despesa = {
  id: string;
  descricao: string;
  valor: number;
  tipo: "entrada" | "saida";
  data: string;
};

export type Relatorio = {
  id: string;
  name: string;
  type: "Mov" | "Mensa" | "Despes";
  de: string;
  ate: string;
  createdAt: string;
};

export type NovoRelatorio = {
  name: string;
  type: Relatorio["type"];
  de: string;
  ate: string;
};

export type RelatorioDados = {
  titulo: string;
  subtitulo: string;
  cards: { label: string; value: string }[];
  linhas: {
    id: string;
    descricao: string;
    data: string;
    situacao: string;
    valor: number;
  }[];
};

export type NovoTemporario = {
  vagaNumber: string;
  valor: number;
  entrada: string;
  saida: string;
  modelo: string;
  placa: string;
};

export type Temporario = {
  id: string;
  vagaNumber: string;
  valor: number;
  entrada: string;
  saida: string;
  modelo: string;
  placa: string;
};

export type Client = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  vagas: Vagancie[];
  telefone: string;
  money: number;
  carro: {
    modelo: string;
    placa: string;
  };
};

export type CreateClientData = Omit<Client, "id" | "vagas"> & {
  password: string;
};

export type Vagancie = {
  number: string;
  busy: boolean;
  feriasIs: boolean;
  feriasExit: string;
  feriasReturn: string;
  client?: Client;
  pago: boolean;
  value: number;
};

// RESULTADOS

type Result = { ok: true } | { ok: false; erro: string };

// STORE

type ADM_propsStore = {
  ArrayVagacie: Vagancie[];
  ArrayClients: Client[];
  total: number;
  occupied: number;
  admId: string;
  money: number;
  ArrayDespesas: Despesa[];
  ArrayTemporarios: Temporario[];
  ArrayRelatorios: Relatorio[],
  relatorioAberto: string | null,

  loadRelatorios: () => Promise<void>;

  addRelatorio: (valor: NovoRelatorio) => Promise<Result>;

  removeRelatorio: (id: string) => Promise<Result>;

  abrirRelatorio: (id: string | null) => void;

  loadDespesas: () => Promise<void>;

  loadTemporarios: () => Promise<void>;

  updateTemporario: (id: string, entrada: string, saida: string) => Promise<Result>;

  removeTemporario: (id: string) => Promise<Result>;

  addTemporario: (valor: NovoTemporario) => Promise<Result>;

  addDespesa: (valor: Omit<Despesa, "id" | "data">) => Promise<Result>;

  hydrate: (vagas: Vagancie[], clients: Client[]) => void;

  setAdmId: (id: string) => void;

  setClient: (number: string, client: Client) => Promise<Result>;

  setNewVagancie: (valor: Vagancie, admId: string) => Promise<Result>;

  setDeleteVagancie: (number: string) => Promise<Result>;

  setMoneyClient: (clientId: string, amount: number) => Promise<Result>;

  setNewData: (
    number: string,
    changes: Partial<Vagancie>
  ) => Promise<Result>;

  
  checkPayment: (clientId: string, ) => Promise<Result>;

  createNewClient: (valor: CreateClientData) => Promise<Result>;

  deleteClient: (id: string) => Promise<Result>;

  updateClient: (id: string, valor: Client) => Promise<Result>;
};

// RECALCULA ESTATÍSTICAS

const stats = (vagas: Vagancie[]) => ({
  total: vagas.length,
  occupied: vagas.filter((v) => v.busy).length,
});

// DEIXA O CLIENTE DENTRO DE CADA VAGA IGUAL AO DA LISTA DE CLIENTES

const sincronizar = (vagas: Vagancie[], clients: Client[]) =>
  vagas.map((v) => {
    if (!v.client) return v;
    const c = clients.find((cl) => cl.id === v.client!.id);
    return c ? { ...v, client: c } : v;
  });

const ok: Result = { ok: true };

const falhou = (erro: string): Result => ({
  ok: false,
  erro,
});

// STORE

export const useADM_PROPS = create<ADM_propsStore>((set, get) => ({
  admId: "",

  ArrayVagacie: [],
  ArrayClients: [],
  ArrayDespesas: [],
  ArrayTemporarios: [],
  ArrayRelatorios: [],
  relatorioAberto: null,
  total: 0,
  occupied: 0,
  money: 0,

  hydrate: (vagas, clients) =>
    set({
      ArrayVagacie: vagas,
      ArrayClients: clients,
      ...stats(vagas),
    }),

    // CHECAGEM PARA CONFERIR SE O CLIENTE ESTÁ EM DÉBITO OU NÃO

checkPayment: async (clientId) => {
  const client = get().ArrayClients.find((c) => c.id === clientId);
  if (!client) return falhou("Cliente não encontrado.");

  const vagasDoCliente = get().ArrayVagacie.filter(
    (v) => v.client?.id === clientId
  );
  if (vagasDoCliente.length === 0) {
    return falhou("Cliente não possui vaga vinculada.");
  }

  const emDia = client.money >= 0;

  // atualiza só as vagas que mudam (no banco e na tela)
  for (const v of vagasDoCliente) {
    if (v.pago !== emDia) {
      const res = await get().setNewData(v.number, { pago: emDia });
      if (!res.ok) return res;
    }
  }

  return emDia ? ok : falhou("Cliente está em dívida.");
},
  // DEFINIR ID DO ADMINISTRADOR

  setAdmId: (id) => set({ admId: id }),

  // Descontar ou adicionar dinheiro ao cliente

setMoneyClient: async (clientId, amount) => {
  let registro: Despesa | null;

  try {
    registro = await db.addMoneyClient(clientId, amount);
  } catch {
    return falhou("Não foi possível atualizar o saldo.");
  }

  set((state) => {
    const clients = state.ArrayClients.map((c) =>
      c.id === clientId ? { ...c, money: c.money + amount } : c
    );

    return {
      ArrayClients: clients,
      ArrayVagacie: sincronizar(state.ArrayVagacie, clients),
      ArrayDespesas: registro
        ? [registro, ...state.ArrayDespesas]
        : state.ArrayDespesas,
    };
  });

  return ok;
},

loadDespesas: async () => {
  try {
    const lista = await db.listDespesas();
    set({ ArrayDespesas: lista });
  } catch {
    // se falhar, mantém a lista que já está na tela
  }
},

addDespesa: async (valor) => {
  let criada: Despesa | null;

  try {
    criada = await db.createDespesa(valor);
  } catch {
    return falhou("Não foi possível salvar a movimentação.");
  }

  if (!criada) {
    return falhou("Administrador não identificado. Faça login novamente.");
  }

  const nova = criada;

  set((state) => ({ ArrayDespesas: [nova, ...state.ArrayDespesas] }));

  return ok;
},

addTemporario: async (valor) => {
  let res: Awaited<ReturnType<typeof db.createTemporario>>;

  try {
    res = await db.createTemporario(valor);
  } catch {
    return falhou("Não foi possível registrar a ocupação temporária.");
  }

  if (!res.ok) return falhou(res.erro);

  const { despesa, ocupada, temporario } = res;

  set((state) => {
    const vagas = state.ArrayVagacie.map((v) =>
      ocupada && v.number === valor.vagaNumber ? { ...v, busy: true } : v
    );

    return {
      ArrayVagacie: vagas,
      ArrayDespesas: [despesa, ...state.ArrayDespesas],
      ArrayTemporarios: [...state.ArrayTemporarios, temporario],
      ...stats(vagas),
    };
  });

  return ok;
},

loadTemporarios: async () => {
  try {
    const lista = await db.listTemporarios();
    set({ ArrayTemporarios: lista });
  } catch {
    // se falhar, mantém a lista que já está na tela
  }
},

updateTemporario: async (id, entrada, saida) => {
  let res: Awaited<ReturnType<typeof db.updateTemporario>>;

  try {
    res = await db.updateTemporario(id, entrada, saida);
  } catch {
    return falhou("Não foi possível atualizar a ocupação temporária.");
  }

  if (!res.ok) return falhou(res.erro);

  const { temporario, busy } = res;

  set((state) => {
    // busy null = vaga com cliente, não mexe
    const vagas =
      busy === null
        ? state.ArrayVagacie
        : state.ArrayVagacie.map((v) =>
            v.number === temporario.vagaNumber ? { ...v, busy } : v
          );

    return {
      ArrayTemporarios: state.ArrayTemporarios.map((t) =>
        t.id === id ? temporario : t
      ),
      ArrayVagacie: vagas,
      ...stats(vagas),
    };
  });

  return ok;
},

removeTemporario: async (id) => {
  let res: Awaited<ReturnType<typeof db.deleteTemporario>>;

  try {
    res = await db.deleteTemporario(id);
  } catch {
    return falhou("Não foi possível excluir a ocupação temporária.");
  }

  if (!res.ok) return falhou(res.erro);

  const { vagaNumber, busy } = res;

  set((state) => {
    const vagas =
      busy === null
        ? state.ArrayVagacie
        : state.ArrayVagacie.map((v) =>
            v.number === vagaNumber ? { ...v, busy } : v
          );

    return {
      ArrayTemporarios: state.ArrayTemporarios.filter((t) => t.id !== id),
      ArrayVagacie: vagas,
      ...stats(vagas),
    };
  });

  return ok;
},

loadRelatorios: async () => {
  try {
    const lista = await db.listRelatorios();
    set({ ArrayRelatorios: lista });
  } catch {
    // se falhar, mantém a lista que já está na tela
  }
},

addRelatorio: async (valor) => {
  let criado: Relatorio | null;

  try {
    criado = await db.createRelatorio(valor);
  } catch {
    return falhou("Não foi possível criar o relatório.");
  }

  if (!criado) {
    return falhou("Administrador não identificado. Faça login novamente.");
  }

  const novo = criado;

  // entra no topo do histórico e já abre
  set((state) => ({
    ArrayRelatorios: [novo, ...state.ArrayRelatorios],
    relatorioAberto: novo.id,
  }));

  return ok;
},

removeRelatorio: async (id) => {
  try {
    await db.deleteRelatorio(id);
  } catch {
    return falhou("Não foi possível apagar o relatório.");
  }

  set((state) => ({
    ArrayRelatorios: state.ArrayRelatorios.filter((r) => r.id !== id),
    relatorioAberto: state.relatorioAberto === id ? null : state.relatorioAberto,
  }));

  return ok;
},

abrirRelatorio: (id) => set({ relatorioAberto: id }),

  // VINCULAR CLIENTE A UMA VAGA

  setClient: async (number, client) => {
    try {
      const res = await db.setClient(number, client.id);
      if (!res.ok) return falhou(res.erro);
    } catch {
      return falhou("Não foi possível vincular o cliente à vaga.");
    }

    set((state) => {
      const vagaNova = state.ArrayVagacie.find((v) => v.number === number);
      if (!vagaNova) return state;

      const atual =
        state.ArrayClients.find((c) => c.id === client.id) ?? client;

      // cliente já com o saldo descontado e a vaga nova na lista dele
      const clienteNovo: Client = {
        ...atual,
        money: atual.money - vagaNova.value,
        vagas: [
          ...atual.vagas.filter((v) => v.number !== number),
          { ...vagaNova, busy: true, client: undefined },
        ],
      };

      const clients = state.ArrayClients.map((c) =>
        c.id === client.id ? clienteNovo : c
      );

      const vagas = state.ArrayVagacie.map((v) =>
        v.number === number
          ? { ...v, busy: true, client: clienteNovo }
          : v
      );

      return {
        ArrayVagacie: sincronizar(vagas, clients),
        ArrayClients: clients,
        ...stats(vagas),
      };
    });

    return ok;
  },

  // CRIAR VAGA

// CRIAR VAGA

setNewVagancie: async (valor, admId) => {
  let criada: Vagancie | null;

  try {
    criada = await db.setNewVagancie(valor, admId);
  } catch {
    return falhou("Não foi possível criar a vaga.");
  }

  if (!criada) {
    return falhou("Já existe uma vaga com esse número.");
  }

  const nova = criada;

  set((state) => {
    const vagas = [...state.ArrayVagacie, nova];

    // se a vaga já veio com cliente, desconta o saldo e põe a vaga na lista dele
    const clients = nova.client
      ? state.ArrayClients.map((c) =>
          c.id === nova.client!.id
            ? {
                ...c,
                money: c.money - nova.value,
                vagas: [...c.vagas, { ...nova, client: undefined }],
              }
            : c
        )
      : state.ArrayClients;

    return {
      ArrayVagacie: sincronizar(vagas, clients),
      ArrayClients: clients,
      ...stats(vagas),
    };
  });

  return ok;
},

  // APAGAR VAGA

  setDeleteVagancie: async (number) => {
    try {
      await db.setDeleteVagancie(number);
    } catch {
      return falhou("Não foi possível apagar a vaga.");
    }

    set((state) => {
      // tira a vaga da lista de cada cliente
      const clients = state.ArrayClients.map((c) => ({
        ...c,
        vagas: c.vagas.filter((v) => v.number !== number),
      }));

      const vagas = state.ArrayVagacie.filter((v) => v.number !== number);

      return {
        ArrayVagacie: sincronizar(vagas, clients),
        ArrayClients: clients,
        ...stats(vagas),
      };
    });

    return ok;
  },

setNewData: async (number, changes) => {
  // separa o cliente do resto: pro banco vai só o id (ou null se tirou)
  const { client: _ignorar, ...resto } = changes;
  const clientId =
    "client" in changes ? (changes.client?.id ?? null) : undefined;

  try {
    await db.setNewData(number, resto, clientId);
  } catch {
    return falhou("Não foi possível atualizar a vaga.");
  }

  set((state) => {
    const antiga = state.ArrayVagacie.find((v) => v.number === number);
    if (!antiga) return state;

    const novoClientId =
      "client" in changes ? changes.client?.id : antiga.client?.id;

    const mudouCliente =
      !!novoClientId && novoClientId !== antiga.client?.id;

    // colocou, trocou ou tirou o cliente: a vaga volta a ser "não paga"
    const trocouVinculo =
      "client" in changes && novoClientId !== antiga.client?.id;

    const pagoFinal = trocouVinculo ? false : (changes.pago ?? antiga.pago);

    // sem cliente não existe férias
    const semFerias = novoClientId
      ? {}
      : { feriasIs: false, feriasExit: "", feriasReturn: "" };

    const vagaNova = {
      ...antiga,
      ...resto,
      ...semFerias,
      pago: pagoFinal,
      client: undefined,
    };

    // tira a vaga de todos os clientes e coloca só no novo (se tiver)
    const clients = state.ArrayClients.map((c) => {
      const semVaga = c.vagas.filter((v) => v.number !== number);

      if (c.id === novoClientId) {
        return {
          ...c,
          money: mudouCliente ? c.money - vagaNova.value : c.money,
          vagas: [...semVaga, vagaNova],
        };
      }

      return { ...c, vagas: semVaga };
    });

    const vagas = state.ArrayVagacie.map((v) =>
      v.number === number
        ? {
            ...v,
            ...resto,
            ...semFerias,
            pago: pagoFinal,
            client: clients.find((c) => c.id === novoClientId),
          }
        : v
    );

    return {
      ArrayVagacie: sincronizar(vagas, clients),
      ArrayClients: clients,
      ...stats(vagas),
    };
  });

  return ok;
},

  // CRIAR CLIENTE

  createNewClient: async (valor) => {
    // Recupera o ADM diretamente do Zustand
    const admId = get().admId;

    if (!admId) {
      return falhou("Administrador não identificado. Faça login novamente.");
    }

    try {
      // Envia os dados do cliente + ID do administrador
      const res = await db.createNewClient({
        ...valor,
        admId,
      });

      if (!res.ok) {
        return falhou(res.erro);
      }

      const novo: Client = {
        id: res.id,
        name: valor.name,
        email: valor.email,
        cpf: valor.cpf,
        telefone: valor.telefone,
        carro: valor.carro,
        money: 0,
        vagas: [],
      };

      set((state) => ({
        ArrayClients: [...state.ArrayClients, novo],
      }));

      return ok;
    } catch {
      return falhou("Não foi possível cadastrar o cliente.");
    }
  },

  // APAGAR CLIENTE

deleteClient: async (id) => {
  try {
    await db.deleteClient(id);
  } catch {
    return falhou("Não foi possível apagar o cliente.");
  }

  set((state) => {
    const vagas = state.ArrayVagacie.map((v) =>
      v.client?.id === id
        ? {
            ...v,
            busy: false,
            client: undefined,
            feriasIs: false,
            feriasExit: "",
            feriasReturn: "",
          }
        : v
    );

    return {
      ArrayClients: state.ArrayClients.filter((c) => c.id !== id),
      ArrayVagacie: vagas,
      ...stats(vagas),
    };
  });

  return ok;
},

  // ATUALIZAR CLIENTE

  updateClient: async (id, valor) => {
    try {
      await db.updateClient(id, valor);
    } catch {
      return falhou("Não foi possível atualizar o cliente.");
    }

    set((state) => {
      // mantém as vagas que já estão na store
      const clients = state.ArrayClients.map((c) =>
        c.id === id ? { ...valor, vagas: c.vagas } : c
      );

      return {
        ArrayClients: clients,
        ArrayVagacie: sincronizar(state.ArrayVagacie, clients),
      };
    });

    return ok;
  },
}));