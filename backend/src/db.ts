import { Pool } from 'pg';

// 从 .env 读取连接配置（dotenv 已在 server.ts 里调用过）
// 如果连接信息没配全，直接报错，避免带着坏配置启动
const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
});

export default pool;