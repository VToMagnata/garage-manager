import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function proxy(req: NextRequest) {
  const token = req.cookies.get("adm_token")?.value;

  try {
    // sem token = não logou
    if (!token) throw new Error();

    // confere se o token é verdadeiro (assinado com o seu JWT_SECRET)
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    await jwtVerify(token, secret);

    // tudo certo, deixa passar
    return NextResponse.next();
  } catch {
    // qualquer problema: manda pro login
    return NextResponse.redirect(new URL("/public/login/adm", req.url));
  }
}

// só vigia as rotas que começam com /adm
export const config = { matcher: ["/adm/:path*"] };