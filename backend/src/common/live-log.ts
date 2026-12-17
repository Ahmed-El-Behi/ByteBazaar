import type { NextFunction, Request, Response } from 'express';

// Journal en direct pour les démonstrations : chaque requête HTTP reçue par l'API et, entre son arrivée et
// sa réponse, chaque requête SQL envoyée à PostgreSQL, résumées sur une ligne. On voit ainsi le trajet
// site → API → base pendant qu'on utilise le site. Activé par LIVE_LOG=1 (backend/.env), éteint par défaut.
export const LIVE_LOG = process.env.LIVE_LOG === '1';

const C = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

export function httpLiveLog(req: Request, res: Response, next: NextFunction) {
  if (req.path.startsWith('/docs')) return next(); // fichiers de la page Swagger
  const start = performance.now();
  console.log(
    `${C.cyan}[HTTP]${C.reset} → ${C.bold}${req.method}${C.reset} ${req.originalUrl}`,
  );
  res.on('finish', () => {
    const ms = Math.round(performance.now() - start);
    const status = res.statusCode;
    const color = status >= 500 ? C.red : status >= 400 ? C.yellow : C.green;
    console.log(
      `${C.cyan}[HTTP]${C.reset} ← ${color}${status}${C.reset} ${req.method} ${req.originalUrl} ${C.dim}· ${ms} ms${C.reset}`,
    );
  });
  next();
}

/** « INSERT INTO "public"."Order" (…) » → « INSERT Order » ; « SELECT … FROM "public"."Product" JOIN … » → « SELECT Product, Brand » */
export function summarizeSql(query: string): string {
  const sql = query.trim();
  const verb = /^(SELECT|INSERT|UPDATE|DELETE|BEGIN|COMMIT|ROLLBACK)\b/i
    .exec(sql)?.[1]
    ?.toUpperCase();
  if (!verb) return sql.slice(0, 60);
  if (verb === 'BEGIN' || verb === 'COMMIT' || verb === 'ROLLBACK')
    return `${verb} (transaction)`;
  const tables = [
    // Tables uniquement : les types énumérés (« ::"public"."OrderStatus" ») apparaissent aussi dans le SQL
    ...new Set(
      [
        ...sql.matchAll(/\b(?:FROM|INTO|UPDATE|JOIN)\s+"public"\."(\w+)"/gi),
      ].map((m) => m[1]),
    ),
  ];
  const shown = tables.slice(0, 3).join(', ');
  return `${verb} ${shown}${tables.length > 3 ? '…' : ''}`.trim();
}

export function sqlLiveLog(event: { query: string; duration: number }) {
  console.log(
    `   ${C.magenta}[SQL]${C.reset} ${summarizeSql(event.query)} ${C.dim}· ${Math.round(event.duration * 10) / 10} ms${C.reset}`,
  );
}
