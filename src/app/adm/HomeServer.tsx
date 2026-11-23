import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import HomeClient from "./HomeClient";
import { listVagas, listClients } from "@/app/adm/actions/Fun-PRIS";

export default async function HomeServer() {
  // pega o id do admin que está dentro do cookie do login
  let admId = "";
  const token = (await cookies()).get("adm_token")?.value;

  if (token) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);
      admId = String(payload.sub ?? "");
    } catch {
      // token inválido ou vencido: admId fica vazio
    }
  }

  const vagas = await listVagas();
  const clientes = await listClients();

  return <HomeClient vagas={vagas} clientes={clientes} admId={admId} />;
}