// 迁移脚本：用 schema_migrations 表记录已执行的迁移，保证幂等。
// 每次只执行"尚未记录"的 .sql 文件，重复运行不会报错。
// 用法：npm run migrate
import 'dotenv/config';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import pool from './db';

async function migrate() {
  // 创建迁移版本表（记录已执行的迁移文件名）
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      file_name  TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  const dir = join(__dirname, '..', 'migrations');
  const files = readdirSync(dir).filter(f => f.endsWith('.sql')).sort();

  // 查询已执行过的
  const { rows } = await pool.query('SELECT file_name FROM schema_migrations');
  const done = new Set(rows.map(r => r.file_name));

  const pending = files.filter(f => !done.has(f));
  console.log(`共 ${files.length} 个迁移文件，待执行 ${pending.length} 个`);

  for (const file of pending) {
    const sql = readFileSync(join(dir, file), 'utf-8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations(file_name) VALUES ($1)', [file]);
      await client.query('COMMIT');
      console.log(`  ✅ ${file} 完成`);
    } catch (e) {
      await client.query('ROLLBACK');
      throw new Error(`迁移 ${file} 失败: ${(e as Error).message}`);
    } finally {
      client.release();
    }
  }

  console.log('迁移全部完成');
  await pool.end();
}

migrate().catch((e) => {
  console.error(e.message);
  process.exit(1);
});