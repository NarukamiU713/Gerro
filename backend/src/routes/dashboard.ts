import { Router, Request, Response } from 'express';
import pool from '../db';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/dashboard —— 用户学习状态聚合（Dashboard 真实数据源）
router.get('/', requireAuth, async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const userId = authReq.user.id;

  try {
    // 1. 各技能(category)平均掌握度 —— 前端雷达图
    const skillsRes = await pool.query(
      `SELECT t.category, AVG(ls.mastery_score) AS mastery
       FROM learning_states ls
       JOIN topics t ON t.id = ls.topic_id
       WHERE ls.user_id = $1
       GROUP BY t.category
       ORDER BY t.category`,
      [userId]
    );

    // 2. 薄弱知识点 —— 掌握度最低的 3 个
    const weakRes = await pool.query(
      `SELECT t.code, t.name, t.category, ls.mastery_score
       FROM learning_states ls
       JOIN topics t ON t.id = ls.topic_id
       WHERE ls.user_id = $1
       ORDER BY ls.mastery_score ASC
       LIMIT 3`,
      [userId]
    );

    // 3. 今日待复习数量 —— next_review_at 已到
    const dueRes = await pool.query(
      `SELECT COUNT(*)::int AS due_count
       FROM learning_states
       WHERE user_id = $1 AND next_review_at <= NOW()`,
      [userId]
    );

    // 4. 已掌握知识点
    const mastered = await pool.query(
      `SELECT t.code, t.name, t.category 
       FROM learning_states ls
       JOIN topics t ON t.id = ls.topic_id
       WHERE user_id = $1 AND mastery_score >= 0.7`,
      [userId]
    );

    const hasData = skillsRes.rows.length > 0;

    // 5. 平均掌握度 —— 对 skills（各 category 掌握度）做等权平均
    const avgMastery = hasData
      ? skillsRes.rows.reduce((sum, r) => sum + Number(r.mastery), 0) / skillsRes.rows.length
      : 0;

    res.json({
      has_data: hasData,
      avg_mastery: Number(avgMastery.toFixed(2)),
      skills: skillsRes.rows.map((r: any) => ({
        category: r.category,
        mastery: Number(parseFloat(r.mastery).toFixed(2)),
      })),
      weak_topics: weakRes.rows.map((r: any) => ({
        code: r.code,
        name: r.name,
        category: r.category,
        mastery: Number(parseFloat(r.mastery_score).toFixed(2)),
      })),
      due_reviews: dueRes.rows[0]?.due_count ?? 0,
      mastered_topics: mastered.rows.map((r: any) => ({
        code: r.code,
        name: r.name,
        category: r.category,
      })),
      mastered_count: mastered.rows.length,
    });
  } catch (e) {
    console.error('Dashboard error:', e);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;