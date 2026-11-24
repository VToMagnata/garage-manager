import { cookies } from "next/headers";
import { jwtVerify } from "jose";

// devolve o id do admin logado, ou "" se não tiver ninguém logado
export async function getSessionAdmId(): Promise<string> {
  const token = (await cookies()).get("adm_token")?.value;
  if (!token) return "";

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return String(payload.sub ?? "");
  } catch {
    return "";
  }
}