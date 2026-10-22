import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET_KEY = new TextEncoder().encode(
  process.env.AUTH_SECRET || "carvotrack_session_jwt_secret_token_secure_key_2026_industrial"
);

const SESSION_COOKIE_NAME = "carvotrack_session";
const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60; // 7 dias

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
  unitId: string;
  unitName?: string;
}

/**
 * Assina um token JWT com as informações do usuário.
 */
export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(SECRET_KEY);
}

/**
 * Verifica e decodifica o token JWT da sessão.
 */
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY, {
      algorithms: ["HS256"],
    });
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/**
 * Grava o cookie HttpOnly seguro de sessão no navegador via Server Action ou Route Handler.
 */
export async function createSessionCookie(payload: SessionPayload): Promise<string> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });

  return token;
}

/**
 * Obtém os dados da sessão ativa decodificando o cookie HttpOnly.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);

  if (!sessionCookie?.value) {
    return null;
  }

  return verifySessionToken(sessionCookie.value);
}

/**
 * Destrói o cookie de sessão no logout.
 */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
