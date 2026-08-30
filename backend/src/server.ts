import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './db';
import authRouter from './routes/auth';
import taskRoutes from './routes/tasks';
import dashRouter from './routes/dashboard';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件配置
app.use(cors());
app.use(express.json());

// 基础健康检查接口：顺便报告数据库是否连通
app.get('/api/health', async (req: Request, res: Response) => {
  let dbStatus = 'disconnected';
  let dbError: string | null = null;
  try {
    const r = await pool.query('SELECT NOW() as now');
    dbStatus = 'connected';
    if (r.rows[0]) dbError = null;
  } catch (e) {
    dbError = (e as Error).message;
  }
  res.json({
    status: 'ok',
    service: 'gerro-backend',
    db: dbStatus,
    dbError,
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRouter);
app.use('/api/tasks', taskRoutes);
app.use('/api/dashboard', dashRouter);

// 启动监听
app.listen(PORT, () => {
  console.log(`[Gerro Server] Running on http://localhost:${PORT}`);
});