import { NextResponse, type NextRequest } from "next/server";

/** Protège l'espace équipe par mot de passe (HTTP Basic) dès que ADMIN_PASSWORD est défini. */
export function middleware(req: NextRequest) {
  const motDePasse = process.env.ADMIN_PASSWORD;
  if (!motDePasse) return NextResponse.next();

  const auth = req.headers.get("authorization") ?? "";
  const [, encode] = auth.split(" ");
  const [, mdp] = encode ? atob(encode).split(":") : [];
  if (mdp === motDePasse) return NextResponse.next();

  return new NextResponse("Authentification requise", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Espace equipe"' },
  });
}

export const config = { matcher: ["/admin/:path*"] };
