# 2 分钟演示流程

> 目标：展示"登录 → 答题 → C++ 引擎计算 → Dashboard 真实变化"的完整闭环。
> 全程约 2 分钟，可边讲边操作。

## 准备（演示前 5 分钟）

```bash
# 终端 1：后端
cd ~/Gerr/backend
npm run dev

# 终端 2：前端
cd ~/Gerr/frontend
npm run dev

# 终端 3（可选）：数据库实时查看
cd ~/Gerr/backend
node -e "const {Pool}=require('pg');require('dotenv/config');const p=new Pool({host:process.env.PGHOST,port:5432,database:process.env.PGDATABASE,user:process.env.PGUSER,password:process.env.PGPASSWORD});setInterval(()=>{p.query('SELECT count(*)::int c FROM task_attempts').then(r=>console.log('task_attempts:',r.rows[0].c))},2000)"
```

## 演示脚本

### 0:00–0:20 开场（30 秒）
- 打开 `http://localhost:5173`
- 讲一句：**"这是一个德语学习平台，核心是一个独立的 C++17 学习状态引擎——每次答题，后端会调用 C++ 计算掌握度和复习计划。"**

### 0:20–0:40 登录 + 初始状态（20 秒）
- 点"登录/注册"，用 `user@gerro.test` / `user123` 登录
- 进"学习面板"，展示 Dashboard
- 讲：**"这里的掌握度、薄弱知识点全部来自数据库，不是写死的假数据。"**

### 0:40–1:20 答题（40 秒）
- 进"练习"，答 **2 道题：一道答对、一道答错**
- 提交时展示实时计时器（"已用时"跳动）
- 答完展示结果卡片：正确性 + 掌握度 + 连续正确 + 复习建议
- 讲：**"每答一题，后端在事务中保存答题记录，并调用 C++ 引擎更新学习状态。"**

### 1:20–1:50 回 Dashboard 看变化（30 秒）
- 回"学习面板"，刷新
- 指雷达图：刚才答对/答错的技能环数值变化
- 指"薄弱知识点"：掌握度最低的知识点更新
- 讲：**"注意雷达图不是动画假数据——是引擎根据你的答题历史算出来的真实结果。"**

### 1:50–2:00 收尾（10 秒）
- 讲：**"这个项目的核心卖点：C++ 引擎真实驱动产品功能，每次答题都改变数据库和推荐。"**

## 备选亮点（时间充裕时）

1. **数据库实锤**：终端 3 里看 `task_attempts` 计数 +1（答题即落库）
2. **C++ 引擎直测**：`echo '{"topic_id":"vocab_food","history":[...]}' | ~/Gerr/cpp-engine/build/learning_cli` 展示 JSON 输出
3. **性能数据**：`~/Gerr/cpp-engine/build/benchmark`，展示 100k 条 5.7ms
4. **单元测试**：`ctest --test-dir ~/Gerr/cpp-engine/build`，展示 6 个用例通过

## 演示注意事项

- 用**干净账号**（新注册）演示空状态 → 答题 → 数据出现的过程更有说服力
- 提前确认后端/前端/PostgreSQL 都在运行（`sudo service postgresql start`）
- 浏览器提前登录好，避免演示时输入密码的等待
