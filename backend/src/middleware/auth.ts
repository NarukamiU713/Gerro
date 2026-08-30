import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// 定义 JWT Payload 的数据结构
export interface JwtUserPayload {
  id: number;
  role?: string;
}

// 继承 Request 并扩展出 user 属性
export interface AuthRequest extends Request {
  user: JwtUserPayload;
}

// 鉴权中间件：校验请求头 Authorization: Bearer <token>
// 用法：在需要登录的接口上挂载，如 router.get('/me', requireAuth, handler)
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未登录' });
  }
  const token = header.slice('Bearer '.length);
  try {
    // 验证签名 + 过期时间；成功则把 payload 挂到 req.user 供后续 handler 使用
    const payload = jwt.verify(token, process.env.JWT_SECRET!);
    (req as any).user = payload; // 含 { id, role }
    next();
  } catch {
    return res.status(401).json({ error: 'token 无效或已过期' });
  }
}