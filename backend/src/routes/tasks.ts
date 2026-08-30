import { Router, Request, Response } from 'express';
import pool from '../db';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { callLearningEngine, ReviewRecordInput } from '../engine';

const router = Router();

/**
 * POST /api/tasks/:id/attempts
 * 提交答题记录 -> 判题 -> 存记录 -> 引擎重算 -> 事务更新掌握度 -> 返回结果
 */
router.post('/:id/attempts', requireAuth, async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const userId = authReq.user.id;
  
  // 修复：处理 params.id 类型断言
  const taskId = parseInt(req.params.id as string, 10);
  const { user_answer, response_time_ms } = req.body;

  if (!user_answer || typeof response_time_ms !== 'number') {
    return res.status(400).json({ error: 'user_answer and response_time_ms are required' });
  }

  // 从连接池获取专属 client 运行事务
  const client = await pool.connect();

  try {
    // 1. 查询题目信息
    const taskRes = await client.query(
      `SELECT t.id, t.topic_id, t.answer, top.code as topic_code 
       FROM tasks t 
       JOIN topics top ON t.topic_id = top.id 
       WHERE t.id = $1`,
      [taskId]
    );

    if (taskRes.rows.length === 0) {
      client.release();
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = taskRes.rows[0];
    const isCorrect = task.answer.trim().toLowerCase() === user_answer.trim().toLowerCase();

    // 2. 开启事务
    await client.query('BEGIN');

    // 3. 写入答题记录 (task_attempts)
    await client.query(
      `INSERT INTO task_attempts (user_id, task_id, correct, response_time_ms, attempted_at)
       VALUES ($1, $2, $3, $4, NOW())`,
      [userId, taskId, isCorrect, response_time_ms]
    );

    // 4. 查询该用户在该 topic 下的所有历史答题记录（按时间升序）
    const historyRes = await client.query(
      `SELECT ta.correct, ta.response_time_ms, ta.attempted_at
       FROM task_attempts ta
       JOIN tasks t ON ta.task_id = t.id
       WHERE ta.user_id = $1 AND t.topic_id = $2
       ORDER BY ta.attempted_at ASC`,
      [userId, task.topic_id]
    );

    // 把 PostgreSQL 返回的格式转换成给 C++ 引擎的 JSON 格式
    const history: ReviewRecordInput[] = historyRes.rows.map((r: any) => ({
      correct: r.correct,
      response_time_ms: r.response_time_ms,
      attempted_at: new Date(r.attempted_at).toISOString(),
    }));

    // 5. 调用 C++ 学习引擎
    const engineResult = await callLearningEngine({
      topic_id: task.topic_code,
      history,
    });

    // 6. 更新或插入 learning_states
    await client.query(
      `INSERT INTO learning_states (user_id, topic_id, mastery_score, next_review_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (user_id, topic_id)
       DO UPDATE SET
         mastery_score = EXCLUDED.mastery_score,
         next_review_at = EXCLUDED.next_review_at,
         updated_at = NOW()`,
      [userId, task.topic_id, engineResult.mastery_score, engineResult.next_review_at]
    );

    // 7. 提交事务
    await client.query('COMMIT');

    // 8. 响应前端
    return res.status(201).json({
      correct: isCorrect,
      expected_answer: task.answer,
      mastery_score: engineResult.mastery_score,
      next_review_at: engineResult.next_review_at,
      recommendation: engineResult.recommendation,
      consecutive_correct: engineResult.consecutive_correct,
    });
  } catch (err: any) {
    // 异常回滚
    await client.query('ROLLBACK');
    console.error('Error in task attempt transaction:', err);
    return res.status(500).json({ error: 'Internal server error', details: err.message });
  } finally {
    // 释放 client 回连接池
    client.release();
  }
});

// GET /api/tasks —— 获取题目列表（含知识点信息）
router.get('/', requireAuth, async (req: Request, res: Response) => {
  const result = await pool.query(
    `SELECT t.id, t.prompt, t.status, top.code AS topic_code, top.name AS topic_name, top.category
     FROM tasks t
     JOIN topics top ON t.topic_id = top.id
     WHERE t.status = 'active'
     ORDER BY t.id`
  );
  res.json({ tasks: result.rows });
});

export default router;