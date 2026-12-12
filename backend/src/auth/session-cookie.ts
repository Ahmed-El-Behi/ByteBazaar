import type { CookieOptions, Request, Response } from 'express';

// Le jeton de session voyage dans un cookie httpOnly : un script injecté dans la page (XSS) ne peut pas le
// lire pour l'envoyer ailleurs. SameSite=Strict : jamais envoyé par une requête venant d'un autre site (CSRF).
// L'en-tête « Authorization: Bearer » reste accepté pour Swagger, les tests et les clients de l'API.
export const SESSION_COOKIE = 'bb_session';
const MAX_AGE_MS = 7 * 24 * 3_600_000; // même durée que le jeton (signOptions.expiresIn de AuthModule)

function options(req: Request): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'strict',
    // HTTPS uniquement en production ou derrière un proxy HTTPS (req.secure suit « trust proxy »)
    secure: req.secure || process.env.NODE_ENV === 'production',
    // Le site relaie /api/* sans le préfixe : sans path, le navigateur limiterait le cookie à /api/auth
    path: '/',
  };
}

export function setSessionCookie(req: Request, res: Response, token: string) {
  res.cookie(SESSION_COOKIE, token, { ...options(req), maxAge: MAX_AGE_MS });
}

export function clearSessionCookie(req: Request, res: Response) {
  res.clearCookie(SESSION_COOKIE, options(req));
}

/** Jeton de la requête : en-tête Bearer en priorité, sinon cookie de session */
export function sessionTokenFrom(headers: {
  authorization?: string;
  cookie?: string;
}): string | null {
  const [type, token] = (headers.authorization ?? '').split(' ');
  if (type === 'Bearer' && token) return token;
  for (const part of (headers.cookie ?? '').split(';')) {
    const eq = part.indexOf('=');
    if (eq > 0 && part.slice(0, eq).trim() === SESSION_COOKIE) {
      const value = part.slice(eq + 1).trim();
      try {
        return decodeURIComponent(value) || null;
      } catch {
        return null;
      }
    }
  }
  return null;
}
