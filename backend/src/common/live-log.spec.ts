import { summarizeSql } from './live-log';

describe('Journal en direct : résumé des requêtes SQL', () => {
  it('garde le verbe et la table', () => {
    expect(
      summarizeSql(
        'INSERT INTO "public"."Order" ("reference","status") VALUES ($1,$2) RETURNING "id"',
      ),
    ).toBe('INSERT Order');
    expect(
      summarizeSql(
        'UPDATE "public"."Product" SET "stockQuantity" = $1 WHERE "id" = $2',
      ),
    ).toBe('UPDATE Product');
  });

  it('liste les tables jointes, sans doublon', () => {
    expect(
      summarizeSql(
        'SELECT "t0"."id" FROM "public"."Product" AS "t0" LEFT JOIN "public"."Brand" AS "t1" ON "t1"."id" = "t0"."brandId" WHERE "public"."Product"."isActive"',
      ),
    ).toBe('SELECT Product, Brand');
  });

  it('ignore les types énumérés présents dans le SQL', () => {
    expect(
      summarizeSql(
        'INSERT INTO "public"."Order" ("status","paymentMethod") VALUES (CAST($1::text AS "public"."OrderStatus"), CAST($2::text AS "public"."PaymentMethod"))',
      ),
    ).toBe('INSERT Order');
  });

  it('signale les transactions', () => {
    expect(summarizeSql('BEGIN')).toBe('BEGIN (transaction)');
    expect(summarizeSql('COMMIT')).toBe('COMMIT (transaction)');
  });
});
