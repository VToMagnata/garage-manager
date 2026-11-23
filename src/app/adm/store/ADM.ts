
import { create } from "zustand";
import * as db from "@/app/adm/actions/Fun-PRIS";

// TIPAGENS

export type Client = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  vagaAssociada: string;
  telefone: string;
  carro: {
    modelo: string;
    placa: string;
  };
};

export type CreateClientData = Omit<
  Client,
  "id" | "vagaAssociada"
> & {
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

type Result =
  | { ok: true }
  | { ok: false; erro: string };

// STORE

type ADM_propsStore = {
  ArrayVagacie: Vagancie[];
  ArrayClients: Client[];
  total: number;
  occupied: number;
  admId: string;

  hydrate: (vagas: Vagancie[], clients: Client[]) => void;

  setAdmId: (id: string) => void;

  setClient: (
    number: string,
    client: Client
  ) => Promise<Result>;

  setNewVagancie: (
    valor: Vagancie,
    admId: string
  ) => Promise<Result>;

  setDeleteVagancie: (
    number: string
  ) => Promise<Result>;

  setNewData: (
    number: string,
    changes: Partial<Vagancie>
  ) => Promise<Result>;

  createNewClient: (
    valor: CreateClientData
  ) => Promise<Result>;

  deleteClient: (id: string) => Promise<Result>;

  updateClient: (
    id: string,
    valor: Client
  ) => Promise<Result>;
};

// RECALCULA ESTATÍSTICAS

const stats = (vagas: Vagancie[]) => ({
  total: vagas.length,
  occupied: vagas.filter((v) => v.busy).length,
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
  total: 0,
  occupied: 0,

  hydrate: (vagas, clients) =>
    set({
      ArrayVagacie: vagas,
      ArrayClients: clients,
      ...stats(vagas),
    }),

  // DEFINIR ID DO ADMINISTRADOR

  setAdmId: (id) => set({ admId: id }),

  // VINCULAR CLIENTE A UMA VAGA

  setClient: async (number, client) => {
    try {
      await db.setClient(number, client.id);
    } catch {
      return falhou("Não foi possível vincular o cliente à vaga.");
    }

    set((state) => {
      const vagas = state.ArrayVagacie.map((v) =>
        v.number === number
          ? {
              ...v,
              busy: true,
              client: {
                ...client,
                vagaAssociada: number,
              },
            }
          : v
      );

      const clients = state.ArrayClients.map((c) =>
        c.id === client.id
          ? { ...c, vagaAssociada: number }
          : c
      );

      return {
        ArrayVagacie: vagas,
        ArrayClients: clients,
        ...stats(vagas),
      };
    });

    return ok;
  },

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

      return {
        ArrayVagacie: vagas,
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
      const vagas = state.ArrayVagacie.filter(
        (v) => v.number !== number
      );

      const clients = state.ArrayClients.map((c) =>
        c.vagaAssociada === number
          ? { ...c, vagaAssociada: "" }
          : c
      );

      return {
        ArrayVagacie: vagas,
        ArrayClients: clients,
        ...stats(vagas),
      };
    });

    return ok;
  },

  // ATUALIZAR DADOS DA VAGA

  setNewData: async (number, changes) => {
    try {
      await db.setNewData(number, changes);
    } catch {
      return falhou("Não foi possível atualizar a vaga.");
    }

    set((state) => {
      const vagas = state.ArrayVagacie.map((v) =>
        v.number === number
          ? { ...v, ...changes }
          : v
      );

      return {
        ArrayVagacie: vagas,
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
        vagaAssociada: "",
      };

      set((state) => ({
        ArrayClients: [
          ...state.ArrayClients,
          novo,
        ],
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
            }
          : v
      );

      return {
        ArrayClients: state.ArrayClients.filter(
          (c) => c.id !== id
        ),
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

    set((state) => ({
      ArrayClients: state.ArrayClients.map((c) =>
        c.id === id ? valor : c
      ),

      ArrayVagacie: state.ArrayVagacie.map((v) =>
        v.client?.id === id
          ? { ...v, client: valor }
          : v
      ),
    }));

    return ok;
  },
}));
