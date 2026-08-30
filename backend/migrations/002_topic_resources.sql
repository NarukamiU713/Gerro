-- ============================================================
-- 002：topic_resources —— 知识点资源表
-- 存放一个知识点关联的多种资源（视频/图片/文件/链接）
-- 用独立子表而非往 topics 加列，支持"一 topic 多资源、多类型"。
-- 本表仅服务前端展示，与 C++ 学习引擎无关。
-- ============================================================

CREATE TABLE IF NOT EXISTS topic_resources (
    id          SERIAL PRIMARY KEY,
    topic_id    INTEGER NOT NULL REFERENCES topics(id),
    type        TEXT NOT NULL,        -- 'video' / 'image' / 'file' / 'link'
    url         TEXT NOT NULL,
    title       TEXT,                 -- 可选的标题/说明
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 常用查询加个索引：按知识点找它的资源
CREATE INDEX IF NOT EXISTS idx_topic_resources_topic_id ON topic_resources(topic_id);