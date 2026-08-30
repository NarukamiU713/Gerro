# backend — Gerro API 服务

Node.js + Express + PostgreSQL 后端。负责 REST API、JWT 鉴权、数据库访问，并调用 C++ 引擎（`../cpp-engine/build/learning_cli`）计算学习状态。

## 快速启动

```bash
npm install
cp .env.example .env    # 配置 PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD/JWT_SECRET
npm run migrate         # 建表
npm run seed            # 种子数据
npm run dev             # http://localhost:3000
```

## 目录结构

```text
backend/
├── migrations/          # SQL 建表脚本
├── src/
│   ├── server.ts        # Express 入口 + 路由挂载
│   ├── db.ts            # pg 连接池
│   ├── engine.ts        # 调 C++ CLI 的封装（child_process + 超时保护）
│   ├── migrate.ts       # 迁移执行
│   ├── seed.ts          # 种子数据（12 知识点 / 12 题 / 2 账号）
│   ├── middleware/auth.ts   # JWT 鉴权中间件
│   └── routes/
│       ├── auth.ts      # 注册 / 登录 / 当前用户
│       ├── tasks.ts     # 题目列表 / 提交答题（事务 + 调引擎 + 更新 learning_states）
│       └── dashboard.ts # 掌握度聚合 / 薄弱知识点 / 今日待复习 / 已掌握
```

## API 一览

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/auth/register` | 注册（scrypt 密码哈希） |
| POST | `/api/auth/login` | 登录（返回 JWT，7 天有效） |
| GET | `/api/auth/me` | 当前用户 |
| GET | `/api/tasks` | 题目列表（含知识点信息，不含答案） |
| POST | `/api/tasks/:id/attempts` | 提交答题：判题 → 存记录 → 调 C++ 引擎 → 事务更新 learning_states |
| GET | `/api/dashboard` | 各技能掌握度 / 薄弱知识点 / 今日待复习 / 已掌握 / avg_mastery |

## 答题闭环（核心）

```text
POST /api/tasks/:id/attempts
  → 判题（比对答案）
  → INSERT task_attempts
  → 查询该用户该 topic 的历史记录
  → 调 C++ CLI（JSON stdin/stdout）
  → UPDATE learning_states（同一事务，BEGIN/COMMIT/ROLLBACK）
  → 返回正确性 + 掌握度 + 下次复习时间
```

## 安全设计

- 密码：`crypto.scrypt` + 随机盐，`timingSafeEqual` 常量时间比较
- 登录错误统一返回"邮箱或密码错误"，防用户枚举
- JWT_SECRET 在 `.env`（已 gitignore），代码无硬编码密钥
- 所有业务接口经 `requireAuth` 鉴权

## 依赖

express / pg / jsonwebtoken / cors / dotenv / ts-node-dev
