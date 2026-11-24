"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";

const cadastroADMSchema = z
  .object({
    name: z.string().trim().min(3, "Digite seu nome completo"),
    email: z.string().trim().toLowerCase().email("E-mail inválido"),
    password: z.string().min(8, "A senha precisa ter no mínimo 8 caracteres"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "As senhas não conferem",
    path: ["confirmPassword"],
  });

export type CadastroADMState =
  | {
      erro?: string;
      campos?: {
        name?: string[];
        email?: string[];
        password?: string[];
        confirmPassword?: string[];
      };
      // devolve o que a pessoa digitou, pra não limpar o formulário no erro
      valores?: { name: string; email: string };
    }
  | undefined;

export async function cadastroADM(
  _estadoAnterior: CadastroADMState,
  formData: FormData
): Promise<CadastroADMState> {
  const valores = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
  };

  // 1. Valida os dados
  const parsed = cadastroADMSchema.safeParse({
    ...valores,
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { campos: parsed.error.flatten().fieldErrors, valores };
  }

  const { name, email, password } = parsed.data;

  // 2. Confere se o e-mail já existe
  const existe = await prisma.aDM.findUnique({ where: { email } });
  if (existe) {
    return { erro: "Esse e-mail já está cadastrado.", valores };
  }

  // 3. Criptografa a senha e salva no banco
  try {
    const hash = await bcrypt.hash(password, 10);

    await prisma.aDM.create({
      data: { name, email, password: hash },
    });
  } catch {
    return { erro: "Não foi possível criar a conta. Tente de novo.", valores };
  }

  // 4. Manda pro login (fica FORA do try/catch de propósito)
  redirect("/public/login/adm");
}