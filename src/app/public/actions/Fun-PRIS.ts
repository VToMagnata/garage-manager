"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";

const loginADMSchema = z.object({
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  password: z.string().min(6, "A senha precisa ter no mínimo 6 caracteres"),
});

export type LoginADMState =
  | {
      erro?: string;
      campos?: { email?: string[]; password?: string[] };
    }
  | undefined;

export async function loginADM(
  _estadoAnterior: LoginADMState,
  formData: FormData
): Promise<LoginADMState> {
  // 1. Valida os dados
  const parsed = loginADMSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { campos: parsed.error.flatten().fieldErrors };
  }
  const { email, password } = parsed.data;

  // 2. Busca o ADM
  const adm = await prisma.aDM.findUnique({ where: { email } });

  // 3. Compara a senha (mesma mensagem pros dois casos)
  const senhaOk = adm ? await bcrypt.compare(password, adm.password) : false;
  if (!adm || !senhaOk) {
    return { erro: "E-mail ou senha de administrador incorretos" };
  }

  // 4. Cria o token do ADM e salva no cookie
  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  const token = await new SignJWT({ sub: adm.id, email: adm.email, role: "adm" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set("adm_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",  
  });

  // 5. Redireciona pro painel do ADM
  redirect("/adm");
}