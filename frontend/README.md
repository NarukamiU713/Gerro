# Gerro — AI 辅助德语学习平台

基于答题历史驱动学习状态计算的德语学习平台。核心是一个 **C++17 学习状态引擎**：每次答题后，后端调用 C++ 引擎计算掌握度与复习计划，并驱动前端 Dashboard 展示真实的学习进度。

## 项目结构

```text
Gerr/
├── frontend/       # React + TypeScript + Vite 前端（纯静态 + API proxy）
├── backend/        # Node/Express + PostgreSQL 后端（REST API + JWT 鉴权）
└── cpp-engine/     # C++17 学习状态引擎（CMake + GoogleTest）
```

## 技术栈

| 模块 | 技术 |
|---|---|
| 前端 | React 19, TypeScript, Vite, Tailwind CSS 4, Motion |
| 后端 | Node.js, Express 5, PostgreSQL 16, pg, JSON Web Token |
| 引擎 | C++17, CMake, GoogleTest, nlohmann/json |

## 核心闭环

```text
登录 → 完成一道练习 → 保存答题记录 → C++ 引擎计算 → Dashboard 更新掌握度与复习建议
```

- 每次答题写入 `task_attempts`，事务中调用 C++ 引擎，更新 `learning_states`
- C++ 引擎基于 EWMA（指数加权移动平均）计算掌握度，按连续正确次数安排 1/2/4/7 天复习间隔
- Dashboard 展示各技能（语法/写作/听力/口语/词汇）真实掌握度、薄弱知识点、今日待复习数量

## 本地启动

**前提**：Node.js 20+、PostgreSQL 16、C++17 编译器（g++ / clang++）

### 1. 数据库

```bash
cd backend
npm install
# 在 .env 中配置 PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD/JWT_SECRET
npm run migrate   # 建表
npm run seed      # 种子数据（演示账号 admin@gerro.test / user@gerro.test）
```

### 2. C++ 引擎

```bash
cd cpp-engine
cmake -S . -B build
cmake --build build
ctest --test-dir build   # 运行单元测试
```

### 3. 后端 + 前端

```bash
cd backend
npm run dev        # API 服务 http://localhost:3000
```

```bash
cd frontend
npm install
npm run dev        # 前端 http://localhost:5173（/api 自动代理到 3000）
```

## 演示账号

| 账号 | 密码 | 角色 |
|---|---|---|
| admin@gerro.test | admin123 | 管理员 |
| user@gerro.test | user123 | 普通用户 |

## 为什么用 C++ 引擎

- **计算核心纯粹**：引擎不处理 HTTP 与数据库，只做学习状态计算，便于单元测试与性能验证
- **真实驱动产品**：每次答题都会实际改变数据库状态与 Dashboard 推荐
- **可解释的调度**：MVP 采用简化的间隔重复规则，不宣称实现完整 FSRS

## 测试

```bash
cd cpp-engine
ctest --test-dir build    # 6 个用例：空输入/全对/有错/超时/全错/非法耗时
```