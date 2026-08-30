-- ============================================================
-- 初始建表：users / topics / tasks / task_attempts / learning_states
-- 第 3 周 · Gerro 学习平台
-- 主键用自增 SERIAL，密码用哈希，全部加外键约束。
-- ============================================================

-- 1) users —— 账户
CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'user',   -- 'user' 或 'admin'
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2) topics —— 知识点词典
CREATE TABLE IF NOT EXISTS topics (
    id       SERIAL PRIMARY KEY,
    code     TEXT NOT NULL UNIQUE,
    name     TEXT NOT NULL,
    category TEXT
);

-- 3) tasks —— 题目
CREATE TABLE IF NOT EXISTS tasks (
    id       SERIAL PRIMARY KEY,
    topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    prompt   TEXT NOT NULL,
    answer   TEXT NOT NULL,
    status   TEXT NOT NULL DEFAULT 'active'
);

-- 4) task_attempts —— 答题记录（不可变历史）
CREATE TABLE IF NOT EXISTS task_attempts (
    id                SERIAL PRIMARY KEY,
    user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    task_id           INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    correct           BOOLEAN NOT NULL,
    response_time_ms  INTEGER NOT NULL,
    attempted_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5) learning_states —— 引擎计算后的学习状态
CREATE TABLE IF NOT EXISTS learning_states (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    topic_id        INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    mastery_score   DOUBLE PRECISION NOT NULL DEFAULT 0,
    next_review_at  TIMESTAMPTZ,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- 一个用户对一个知识点只有一条状态
    UNIQUE (user_id, topic_id)
);

-- 建索引加速查询
CREATE INDEX idx_attempts_user ON task_attempts(user_id);
CREATE INDEX idx_attempts_task ON task_attempts(task_id);
CREATE INDEX idx_states_next_review ON learning_states(next_review_at) WHERE next_review_at IS NOT NULL;