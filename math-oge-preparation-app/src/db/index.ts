import type { drizzle } from "drizzle-orm/node-postgres";
import type { Pool } from "pg";

type Db = ReturnType<typeof drizzle>;
type PgPool = InstanceType<typeof Pool>;

let cachedDb: Db | null = null;
let pending: Promise<Db> | null = null;

/**
 * Ленивое подключение к PostgreSQL.
 *
 * Импорт `pg` и `drizzle-orm/node-postgres` отложен до первого вызова:
 * в portable-сборке (exe) внешние модули недоступны, и вызывающий код
 * отрабатывает ошибку через свой try/catch (тренировка работает без БД).
 */
export function getDb(): Promise<Db> {
  if (cachedDb) return Promise.resolve(cachedDb);
  if (!pending) {
    pending = (async () => {
      const databaseUrl = process.env.DATABASE_URL;
      if (!databaseUrl) {
        throw new Error("DATABASE_URL is required");
      }
      const [{ drizzle: drizzleFn }, { Pool: PoolCtor }] = await Promise.all([
        import("drizzle-orm/node-postgres"),
        import("pg"),
      ]);
      const globalForDb = globalThis as typeof globalThis & {
        __arenaNextJsPostgresqlPool?: PgPool;
      };
      const pool =
        globalForDb.__arenaNextJsPostgresqlPool ??
        new PoolCtor({ connectionString: databaseUrl });
      if (process.env.NODE_ENV !== "production") {
        globalForDb.__arenaNextJsPostgresqlPool = pool;
      }
      cachedDb = drizzleFn(pool) as Db;
      return cachedDb;
    })().catch((err) => {
      pending = null; // повторная попытка при следующем вызове
      throw err;
    });
  }
  return pending;
}
