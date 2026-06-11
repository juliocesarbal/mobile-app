/** Decodifica el payload de un JWT (sin validar la firma; solo para leer claims). */

function base64UrlDecode(input: string): string {
  // base64url -> base64
  let b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  // atob existe en RN (Hermes) de forma global. Decodifica a UTF-8.
  const decode = (globalThis as { atob?: (s: string) => string }).atob;
  if (typeof decode !== 'function') {
    throw new Error('atob no disponible para decodificar el JWT');
  }
  return decodeURIComponent(
    Array.prototype.map
      .call(decode(b64), (c: string) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join(''),
  );
}

export interface JwtPayload {
  sub?: string | number;
  rol?: string;
  exp?: number;
  [k: string]: unknown;
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    return JSON.parse(base64UrlDecode(parts[1])) as JwtPayload;
  } catch {
    return null;
  }
}

/** Devuelve true si el token ya expiro (claim exp en segundos). */
export function isExpired(token: string): boolean {
  const payload = decodeJwt(token);
  if (!payload?.exp) return false;
  return Date.now() >= payload.exp * 1000;
}

/** asesor_id = claim `sub` del JWT. */
export function getSub(token: string): string | null {
  const payload = decodeJwt(token);
  return payload?.sub != null ? String(payload.sub) : null;
}
