import { Router, Request, Response } from 'express';
import { scryptSync, randomBytes, timingSafeEqual } from 'crypto';
import jwt from 'jsonwebtoken';
import pool from '../db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// ---------- 密码哈希工具（与 seed.ts 同格式：salt:hash）----------
function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

// 验证密码：用存储的盐重算哈希，constant-time 比较防时序攻击
function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

// 签发 JWT（7 天有效）
function signToken(id: number, role: string): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET 未配置');
  return jwt.sign({ id, role }, secret, { expiresIn: '7d' });
}

// ---------- 接口 ----------

// POST /api/auth/register —— 注册
router.post('/register', async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: '邮箱格式不正确' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: '密码至少 6 位' });
  }

  // 邮箱唯一性检查
  const dup = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
  if (dup.rowCount) return res.status(409).json({ error: '该邮箱已注册' });

  const hash = hashPassword(password);
  const ins = await pool.query(
    'INSERT INTO users (email, password_hash) VALUES ($1,$2) RETURNING id, email, role',
    [email, hash]
  );
  const user = ins.rows[0];
  const token = signToken(user.id, user.role);
  res.status(201).json({ token, user: { id: user.id, email: user.email, role: user.role } });
});

// POST /api/auth/login —— 登录
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: '缺少邮箱或密码' });
  }

  const r = await pool.query(
    'SELECT id, email, password_hash, role FROM users WHERE email=$1',
    [email]
  );
  const user = r.rows[0];
  // 统一报错信息，不透露"邮箱不存在"还是"密码错"
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: '邮箱或密码错误' });
  }

  const token = signToken(user.id, user.role);
  res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
});

// GET /api/auth/me —— 获取当前登录用户（需要 token）
router.get('/me', requireAuth, async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const r = await pool.query('SELECT id, email, role FROM users WHERE id=$1', [userId]);
  const user = r.rows[0];
  if (!user) return res.status(404).json({ error: '用户不存在' });
  res.json({ user });
});

export default router;