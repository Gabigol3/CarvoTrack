import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET_KEY = new TextEncoder().encode(
  process.env.AUTH_SECRET || "carvotrack_session_jwt_secret_token_secure_key_2026_industrial"
);

const SESSION_COOKIE_NAME = "carvotrack_session";

// Rotas públicas que não requerem autenticação
const PUBLIC_PATHS = ["/login", "/cadastro", "/api/health"];

// Matriz RBAC de proteção de rotas no servidor
const ROLE_ROUTE_RESTRICTIONS: Record<string, string[]> = {
  "/usuarios": ["admin"],
  "/configuracoes": ["admin", "gestor"],
  "/relatorios": ["admin", "gestor", "engenheiro"],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permite arquivos estáticos internos do Next.js e assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const isPublicRoute = PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  let isValidSession = false;
  let userRole: string | null = null;

  if (sessionCookie) {
    try {
      const { payload } = await jwtVerify(sessionCookie, SECRET_KEY, { algorithms: ["HS256"] });
      isValidSession = true;
      userRole = (payload.role as string) || null;
    } catch {
      isValidSession = false;
    }
  }

  // 1. Redirecionamento da rota raiz '/'
  if (pathname === "/") {
    if (isValidSession) {
      return NextResponse.redirect(new URL("/visao-geral", request.url));
    } else {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // 2. Se estiver tentando acessar rota pública (login/cadastro) já logado, redireciona para /visao-geral
  if (isPublicRoute && isValidSession) {
    return NextResponse.redirect(new URL("/visao-geral", request.url));
  }

  // 3. Se for rota protegida e não tiver sessão válida, redireciona para o login
  if (!isPublicRoute && !isValidSession) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") {
      loginUrl.searchParams.set("redirect", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  // 4. Verificação de permissão RBAC server-side para rotas restritas
  if (isValidSession && userRole) {
    for (const [restrictedPath, allowedRoles] of Object.entries(ROLE_ROUTE_RESTRICTIONS)) {
      if (pathname === restrictedPath || pathname.startsWith(`${restrictedPath}/`)) {
        if (!allowedRoles.includes(userRole)) {
          const deniedUrl = new URL("/visao-geral", request.url);
          deniedUrl.searchParams.set("error", "permissao_insuficiente");
          return NextResponse.redirect(deniedUrl);
        }
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Aplica o middleware em todas as requisições exceto assets estáticos
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
