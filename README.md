# Gerro — AI 辅助德语学习平台

基于**答题历史驱动学习状态计算**的德语学习平台。核心是一个独立的 **C++17 学习状态引擎**：每次答题后，后端调用 C++ 引擎计算掌握度与复习计划，并驱动前端 Dashboard 展示真实的学习进度。

> 这不是"为了用 C++ 而用 C++"。C++ 模块负责学习状态计算；后端负责 API、鉴权和数据库；前端负责展示。

## 核心闭环

```text
登录 → 完成一道练习 → 保存答题记录 → C++ 引擎计算 → Dashboard 更新掌握度与复习建议
```

## 项目结构

```text
Gerr/
├── frontend/       # React + TypeScript + Vite 前端（纯静态 + /api 代理）
├── backend/        # Node/Express + PostgreSQL 后端（REST API + JWT 鉴权）
└── cpp-engine/     # C++17 学习状态引擎（CMake + GoogleTest + CLI 适配器）
```

## 技术栈

| 模块 | 技术 |
|---|---|
| 前端 | React 19, TypeScript, Vite, Tailwind CSS 4, Motion |
| 后端 | Node.js 20, Express 5, PostgreSQL 16, pg, JWT |
| 引擎 | C++17, CMake, GoogleTest, nlohmann/json |

## 数据模型（五张表）

| 表 | 用途 | 关键字段 |
|---|---|---|
| `users` | 账户与角色 | `email`, `password_hash`, `role` |
| `topics` | 原子知识点词典 | `code`(如 `grammar_verb_tense`), `name`, `category` |
| `tasks` | 题目 | `topic_id`, `prompt`, `answer`, `status` |
| `task_attempts` | 不可变答题历史 | `user_id`, `task_id`, `correct`, `response_time_ms` |
| `learning_states` | 引擎算出的状态 | `user_id`, `topic_id`, `mastery_score`, `next_review_at` |

关键设计：**topics 是全局词典（不含任何用户数据），learning_states 存每个用户对每个知识点的个人状态**——词典与个人状态分离。

## 本地启动

**前提**：Node.js 20+、PostgreSQL 16、C++17 编译器（g++ / clang++）、CMake 3.20+

### 1. 数据库（backend）

```bash
cd backend
npm install
cp .env.example .env   # 配置 PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD/JWT_SECRET
npm run migrate        # 建表
npm run seed           # 种子数据（演示账号 + 12 个知识点 + 12 道题）
```

### 2. C++ 引擎（cpp-engine）

```bash
cd cpp-engine
cmake -S . -B build
cmake --build build
ctest --test-dir build        # 6 个单元测试
./build/benchmark             # 性能基准测试
```

### 3. 后端 + 前端

```bash
cd backend
npm run dev          # API 服务 http://localhost:3000
```

```bash
cd frontend
npm install
npm run dev          # 前端 http://localhost:5173（/api 自动代理到 3000）
```

## 演示账号

| 账号 | 密码 | 角色 |
|---|---|---|
| admin@gerro.test | admin123 | 管理员 |
| user@gerro.test | user123 | 普通用户 |

## 性能基准（AMD Ryzen 7 7735H / g++ 13.3 / WSL2，Release 默认配置）

```text
Mode A - single analyze() over N records:
  N=1,000    total=51.7 µs   per-record=0.052 µs
  N=10,000   total=534 µs    per-record=0.053 µs
  N=100,000  total=5,708 µs  per-record=0.057 µs

Mode B - incremental recompute after each answer (total):
  N=1,000    total=24.4 ms
  N=10,000   total=2,742 ms
```

**解读**：
- **Mode A（批量分析）近线性扩展**：10 万条记录单次分析仅约 5.7ms，适合后台批量重算。
- **Mode B（每次答题全量重算）是 O(N²)**：数据量×10，耗时×112——这正是真实系统**不应**在每次答题时全库重算的原因。本项目的答题接口只重算**该用户该知识点**的记录（量小），因此无此问题。

> 性能数据只描述本机测试条件下的事实，不声称"高并发"或"生产级"。

## 为什么用 C++ 引擎

1. **计算核心纯粹**：引擎不处理 HTTP 与数据库，只做学习状态计算，便于单元测试与性能验证。
2. **真实驱动产品**：每次答题都会实际改变数据库中的学习状态和 Dashboard 推荐，不是"假功能"。
3. **可解释的调度**：MVP 采用简化的间隔重复规则（EWMA 掌握度 + 1/2/4/7 天间隔），不宣称实现完整 FSRS——参数训练依赖大量个人复习数据，MVP 先做可解释、可验证的简化调度。

## 测试

```bash
cd cpp-engine
ctest --test-dir build   # 6 个用例：空输入/全对/有错/超时/全错/非法耗时
```

## 当前限制

- 仅支持选择题/判断题，无 AI 写作批改与口语评分
- 管理端仅种子数据，无完整后台系统
- 引擎为简化间隔重复规则，非官方 FSRS
- 无 Docker / CI / 微服务 / 大规模并发
