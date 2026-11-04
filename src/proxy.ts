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
// Define restrições específicas para áreas protegidas
const ROLE_ROUTE_RESTRICTIONS: Record<string, string[]> = {
  // Cadastro de Fornos: Exclusivo Engenheiro e Admin (Operador NÃO cadastra fornos)
  "/fornos/novo": ["admin", "engenheiro"],

  // Logística & Pátio: Exclusivo Admin, Gestor e Logística
  "/encomendas": ["admin", "gestor", "logistica"],
  "/estoques": ["admin", "gestor", "logistica"],
  "/transporte": ["admin", "gestor", "logistica"],

  // Gestão & Inteligência: Exclusivo Admin e Gestor
  "/producao": ["admin", "gestor"],
  "/relatorios": ["admin", "gestor"],
  "/rendimento": ["admin", "gestor"],
  "/sustentabilidade": ["admin", "gestor"],

  // Usuários e Acessos: Exclusivo Admin e Gestor (Gestor apenas visualiza)
  "/usuarios": ["admin", "gestor"],

  // Configurações & Empresas: Exclusivo Admin
  "/configuracoes": ["admin"],
  "/empresas": ["admin"],
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permite arquivos estáticos internos do Next.js, API e assets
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

  const normalizedRole = userRole?.toLowerCase() || null;
  const defaultHome = normalizedRole === "logistica" ? "/encomendas" : "/visao-geral";

  // 1. Redirecionamento da rota raiz '/'
  if (pathname === "/") {
    if (isValidSession) {
      return NextResponse.redirect(new URL(defaultHome, request.url));
    } else {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // 2. Se estiver tentando acessar rota pública (login/cadastro) já autenticado, vai para sua home
  if (isPublicRoute && isValidSession) {
    return NextResponse.redirect(new URL(defaultHome, request.url));
  }

  // 3. Se for rota protegida e não tiver sessão válida, redireciona para login
  if (!isPublicRoute && !isValidSession) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") {
      loginUrl.searchParams.set("redirect", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  // 4. Verificação de permissão RBAC server-side para rotas restritas
  if (isValidSession && normalizedRole) {
    // Administrador tem acesso irrestrito garantido a todas as rotas
    if (normalizedRole === "admin") {
      return NextResponse.next();
    }

    const fallbackHome = normalizedRole === "logistica" ? "/encomendas" : "/visao-geral";

    // Se o usuário da logística tentar acessar a operação central, redireciona para /encomendas
    if (normalizedRole === "logistica" && (pathname === "/visao-geral" || pathname.startsWith("/monitoramento") || pathname.startsWith("/fornos") || pathname.startsWith("/lotes") || pathname.startsWith("/sensores"))) {
      if (pathname !== fallbackHome) {
        return NextResponse.redirect(new URL(fallbackHome, request.url));
      }
    }

    // Ordenar por especificidade de rota (ex: /fornos/novo antes de /fornos)
    const sortedRestrictions = Object.entries(ROLE_ROUTE_RESTRICTIONS).sort(
      ([pathA], [pathB]) => pathB.length - pathA.length
    );

    for (const [restrictedPath, allowedRoles] of sortedRestrictions) {
      if (pathname === restrictedPath || pathname.startsWith(`${restrictedPath}/`)) {
        if (!allowedRoles.includes(normalizedRole)) {
          // Proteção contra loop: se o fallbackHome for igual à rota atual, não redireciona
          if (pathname === fallbackHome) {
            return NextResponse.next();
          }
          const deniedUrl = new URL(fallbackHome, request.url);
          deniedUrl.searchParams.set("error", "permissao_insuficiente");
          return NextResponse.redirect(deniedUrl);
        }
        break; // Match mais específico já validado
      }
    }
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: [
    /*
     * Aplica o proxy em todas as requisições exceto assets estáticos
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};

