import { redirect } from "next/navigation";
import HomeClient from "./HomeClient";
import { listVagas, listClients } from "@/app/adm/actions/Fun-PRIS";
import { getSessionAdmId } from "@/app/adm/actions/Session";

export default async function HomeServer() {
  const admId = await getSessionAdmId();

  // sem login válido? manda pro login
  if (!admId) redirect("/public/login/adm");

  const vagas = await listVagas();
  const clientes = await listClients();

  return <HomeClient vagas={vagas} clientes={clientes} admId={admId} />;
}