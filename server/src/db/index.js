import mysql from 'mysql2/promise';
import pg from 'pg';
import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { config } from '../config/db.config.js';

// Parse PostgreSQL NUMERIC/DECIMAL (1700) and INT8/COUNT (20) cleanly as JS numbers
pg.types.setTypeParser(1700, (val) => (val === null ? null : parseFloat(val)));
pg.types.setTypeParser(20, (val) => (val === null ? null : Number(val)));

let activeClient = 'none'; // 'postgres' | 'mysql' | 'sqlite'
let pgPool = null;
let mysqlPool = null;
let sqliteDb = null;

/**
 * Convert MySQL/SQLite `?` placeholders to PostgreSQL `$1, $2, ...` outside single-quoted literals
 */
function convertPlaceholdersToPg(sql) {
  let idx = 0;
  let out = '';
  let inSingleQuote = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      out += ch;
      if (inSingleQuote && sql[i + 1] === "'") {
        out += "'";
        i++;
      } else {
        inSingleQuote = !inSingleQuote;
      }
    } else if (ch === '?' && !inSingleQuote) {
      idx += 1;
      out += `$${idx}`;
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * Execute normalized SQL on a PostgreSQL Pool or Client
 */
async function executePostgresQuery(runner, sql, params = []) {
  const safeParams = params.map((p) => (p === undefined ? null : p));
  let trimmed = sql.trim();
  const upper = trimmed.toUpperCase();

  // PRAGMA statements are SQLite-only; safely no-op on Postgres
  if (upper.startsWith('PRAGMA')) {
    return { insertId: null, affectedRows: 0 };
  }

  // Handle SQLite-style INSERT OR REPLACE on business_settings / stored_files cleanly
  if (upper.startsWith('INSERT OR REPLACE INTO BUSINESS_SETTINGS')) {
    const pgSql = convertPlaceholdersToPg(
      `INSERT INTO business_settings (setting_key, setting_value) VALUES (?, ?)
       ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = CURRENT_TIMESTAMP`
    );
    const res = await runner.query(pgSql, safeParams.slice(0, 2));
    return { insertId: null, affectedRows: res.rowCount };
  }

  // Handle MySQL ON DUPLICATE KEY UPDATE on business_settings
  if (/ON\s+DUPLICATE\s+KEY\s+UPDATE/i.test(trimmed) && /business_settings/i.test(trimmed)) {
    const pgSql = convertPlaceholdersToPg(
      `INSERT INTO business_settings (setting_key, setting_value) VALUES (?, ?)
       ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = CURRENT_TIMESTAMP`
    );
    const res = await runner.query(pgSql, safeParams.slice(0, 2));
    return { insertId: null, affectedRows: res.rowCount };
  }

  let pgSql = convertPlaceholdersToPg(trimmed);

  if (upper.startsWith('SELECT') || upper.startsWith('WITH')) {
    const res = await runner.query(pgSql, safeParams);
    return res.rows;
  }

  if (upper.startsWith('INSERT') && !/\bRETURNING\b/i.test(pgSql)) {
    const withReturning = `${pgSql.replace(/;\s*$/, '')} RETURNING id`;
    try {
      const res = await runner.query(withReturning, safeParams);
      return {
        insertId: res.rows?.[0]?.id ?? null,
        affectedRows: res.rowCount
      };
    } catch (err) {
      // Fallback if table has no id column
      if (err.code === '42703') {
        const res = await runner.query(pgSql, safeParams);
        return { insertId: null, affectedRows: res.rowCount };
      }
      throw err;
    }
  }

  const res = await runner.query(pgSql, safeParams);
  return {
    insertId: res.rows?.[0]?.id ?? null,
    affectedRows: res.rowCount
  };
}

/**
 * Universal Database Wrapper (PostgreSQL -> MySQL -> SQLite)
 */
export async function initDatabase() {
  const wantsPostgres =
    config.db.client === 'postgres' ||
    config.db.client === 'postgresql' ||
    (config.db.client !== 'sqlite' && config.db.client !== 'mysql' && Boolean(config.db.databaseUrl));

  if (wantsPostgres && config.db.databaseUrl) {
    try {
      console.log('[DB] Attempting PostgreSQL connection via DATABASE_URL...');
      const isLocal =
        config.db.databaseUrl.includes('localhost') ||
        config.db.databaseUrl.includes('127.0.0.1');

      const testPool = new pg.Pool({
        connectionString: config.db.databaseUrl,
        ssl: isLocal ? false : { rejectUnauthorized: false },
        max: 10
      });

      await testPool.query('SELECT 1');
      pgPool = testPool;
      activeClient = 'postgres';
      console.log('[DB] Successfully connected to persistent PostgreSQL database!');
      return { client: 'postgres', db: pgPool };
    } catch (err) {
      console.error(`[DB] PostgreSQL connection failed (${err.message}).`);
      if (config.db.client === 'postgres' || config.db.client === 'postgresql') {
        throw err;
      }
    }
  }

  if (config.db.client === 'mysql' || (config.db.client === 'auto' && process.env.DB_HOST)) {
    try {
      console.log(`[DB] Attempting MySQL connection on ${config.db.host}:${config.db.port}...`);
      const testPool = mysql.createPool({
        host: config.db.host,
        port: config.db.port,
        user: config.db.user,
        password: config.db.password,
        database: config.db.database,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        decimalNumbers: true
      });

      await testPool.query('SELECT 1');
      mysqlPool = testPool;
      activeClient = 'mysql';
      console.log(`[DB] Successfully connected to MySQL database "${config.db.database}"!`);
      return { client: 'mysql', db: mysqlPool };
    } catch (err) {
      console.warn(`[DB] MySQL connection failed (${err.message}). Falling back to SQLite.`);
    }
  }

  // Standalone / Local SQLite Fallback
  const dbDir = path.dirname(config.db.sqlitePath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  sqliteDb = new sqlite3.Database(config.db.sqlitePath);
  activeClient = 'sqlite';
  console.log(`[DB] Connected to SQLite database at: ${config.db.sqlitePath}`);

  if (process.env.RENDER) {
    console.warn(
      '[DB WARNING] Running on Render with ephemeral local SQLite! Data & uploads will reset on restart unless DATABASE_URL (PostgreSQL) or external MySQL is set.'
    );
  }

  await new Promise((resolve, reject) => {
    sqliteDb.run('PRAGMA foreign_keys = ON;', (err) => {
      if (err) reject(err);
      else resolve();
    });
  });

  return { client: 'sqlite', db: sqliteDb };
}

/**
 * Universal Query Handler across PostgreSQL, MySQL, and SQLite
 */
export async function query(sql, params = []) {
  if (!activeClient || activeClient === 'none') {
    await initDatabase();
  }

  const safeParams = params.map((p) => (p === undefined ? null : p));

  if (activeClient === 'postgres') {
    return executePostgresQuery(pgPool, sql, safeParams);
  }

  if (activeClient === 'mysql') {
    if (sql.trim().toUpperCase().startsWith('PRAGMA')) {
      return { insertId: null, affectedRows: 0 };
    }
    const [rows] = await mysqlPool.execute(sql, safeParams);
    if (rows && typeof rows.insertId !== 'undefined') {
      return {
        rows: [],
        insertId: rows.insertId,
        affectedRows: rows.affectedRows
      };
    }
    return rows;
  }

  return new Promise((resolve, reject) => {
    const trimmed = sql.trim().toUpperCase();
    if (trimmed.startsWith('SELECT') || trimmed.startsWith('PRAGMA') || trimmed.startsWith('WITH')) {
      sqliteDb.all(sql, safeParams, (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      });
    } else {
      sqliteDb.run(sql, safeParams, function (err) {
        if (err) return reject(err);
        resolve({
          insertId: this.lastID,
          affectedRows: this.changes
        });
      });
    }
  });
}

/**
 * Upsert key/value into business_settings safely on Postgres, MySQL, and SQLite
 */
export async function upsertBusinessSetting(key, value) {
  const strVal = value === null || value === undefined ? '' : String(value);
  if (activeClient === 'postgres') {
    await query(
      `INSERT INTO business_settings (setting_key, setting_value)
       VALUES (?, ?)
       ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = CURRENT_TIMESTAMP`,
      [key, strVal]
    );
  } else if (activeClient === 'mysql') {
    await query(
      `INSERT INTO business_settings (setting_key, setting_value)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = ?, updated_at = CURRENT_TIMESTAMP`,
      [key, strVal, strVal]
    );
  } else {
    await query(
      `INSERT OR REPLACE INTO business_settings (setting_key, setting_value) VALUES (?, ?)`,
      [key, strVal]
    );
  }
}

/**
 * Convenience helper to get a single row
 */
export async function getOne(sql, params = []) {
  const rows = await query(sql, params);
  if (Array.isArray(rows)) {
    return rows[0] || null;
  }
  return null;
}

/**
 * Transaction Wrapper
 */
export async function transaction(callback) {
  if (!activeClient || activeClient === 'none') {
    await initDatabase();
  }

  if (activeClient === 'postgres') {
    const client = await pgPool.connect();
    await client.query('BEGIN');
    try {
      const txHelper = {
        query: (sql, params = []) => executePostgresQuery(client, sql, params),
        getOne: async (sql, params = []) => {
          const rows = await executePostgresQuery(client, sql, params);
          return Array.isArray(rows) ? rows[0] || null : null;
        }
      };
      const result = await callback(txHelper);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  if (activeClient === 'mysql') {
    const connection = await mysqlPool.getConnection();
    await connection.beginTransaction();
    try {
      const txHelper = {
        query: async (sql, params = []) => {
          const safe = params.map((p) => (p === undefined ? null : p));
          const [res] = await connection.execute(sql, safe);
          return res;
        },
        getOne: async (sql, params = []) => {
          const safe = params.map((p) => (p === undefined ? null : p));
          const [res] = await connection.execute(sql, safe);
          return Array.isArray(res) ? res[0] : null;
        }
      };
      const result = await callback(txHelper);
      await connection.commit();
      return result;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  }

  await query('BEGIN TRANSACTION');
  try {
    const txHelper = {
      query: (sql, params = []) => query(sql, params),
      getOne: (sql, params = []) => getOne(sql, params)
    };
    const result = await callback(txHelper);
    await query('COMMIT');
    return result;
  } catch (err) {
    await query('ROLLBACK');
    throw err;
  }
}

export function getActiveClient() {
  return activeClient;
}

export async function syncPostgresSequences(tables = []) {
  if (activeClient !== 'postgres') return;
  for (const tbl of tables) {
    try {
      await pgPool.query(
        `SELECT setval(pg_get_serial_sequence('${tbl}', 'id'), COALESCE((SELECT MAX(id) FROM ${tbl}), 1), true)`
      );
    } catch (_) {}
  }
}

export default {
  initDatabase,
  query,
  getOne,
  transaction,
  upsertBusinessSetting,
  syncPostgresSequences,
  getActiveClient
};
