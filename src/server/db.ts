import mysql from "mysql2/promise";
import { randomUUID } from "node:crypto";
import { SKEMA } from "./skema";

const g = globalThis as unknown as { pool?: mysql.Pool };
export const pool: mysql.Pool = (g.pool ??= mysql.createPool({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "posyandu_ilp",
  dateStrings: true, // DATE columns come back as "YYYY-MM-DD" strings
  decimalNumbers: true, // DECIMAL columns come back as numbers
  connectionLimit: 8,
}));
type Conn = mysql.Pool | mysql.PoolConnection;

export async function rows<T = Record<string, unknown>>(sql: string, p: unknown[] = [], c: Conn = pool): Promise<T[]> {
  const [r] = await c.query(sql, p);
  return r as T[];
}
export async function satu<T = Record<string, unknown>>(sql: string, p: unknown[] = [], c: Conn = pool): Promise<T | null> {
  return (await rows<T>(sql, p, c))[0] ?? null;
}

function pastikan(tabel: string, kolom: string[]) {
  const s = SKEMA[tabel];
  if (!s) throw new Error(`Tabel tidak dikenal: ${tabel}`);
  for (const k of kolom) if (!(k in s.cols)) throw new Error(`Kolom tidak dikenal: ${tabel}.${k}`);
  return s;
}
const bt = (x: string) => `\`${x}\``;

// Column names are checked against the schema, values are always bound parameters.
export async function sisip(tabel: string, data: Record<string, unknown>, c: Conn = pool): Promise<string> {
  const s = pastikan(tabel, Object.keys(data));
  const d: Record<string, unknown> = { ...data };
  if (s.pk !== "no_kk" && d[s.pk] == null) d[s.pk] = randomUUID();
  const k = Object.keys(d);
  await c.query(`INSERT INTO ${bt(tabel)} (${k.map(bt).join(",")}) VALUES (${k.map(() => "?").join(",")})`, k.map((x) => d[x] ?? null));
  return String(d[s.pk]);
}
export async function ubah(tabel: string, pk: string, data: Record<string, unknown>, c: Conn = pool) {
  const s = pastikan(tabel, Object.keys(data));
  const k = Object.keys(data);
  if (k.length === 0) return;
  await c.query(`UPDATE ${bt(tabel)} SET ${k.map((x) => `${bt(x)}=?`).join(",")} WHERE ${bt(s.pk)}=?`, [...k.map((x) => data[x] ?? null), pk]);
}
export async function transaksi<T>(fn: (c: mysql.PoolConnection) => Promise<T>): Promise<T> {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const r = await fn(c);
    await c.commit();
    return r;
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}
export class GalatInput extends Error {
  constructor(public daftar: string[], public status = 400) { super(daftar.join(" ")); }
}
