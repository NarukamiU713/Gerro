// 种子数据：topics / tasks / 演示账号
// 用法：npm run seed   （可重复执行，不会重复插入）
import 'dotenv/config';
import { scryptSync, randomBytes } from 'crypto';
import pool from './db';

// 密码哈希工具：scrypt + 随机盐
function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

// ---- 原子知识点（code 是细粒度知识点，category 是大技能维度）----
const topics = [
  // 语法 grammar
  { code: 'grammar_verb_tense',    name: '动词时态',     category: 'grammar' },
  { code: 'grammar_noun_gender',   name: '名词性属',     category: 'grammar' },
  { code: 'grammar_word_order',    name: '语序',         category: 'grammar' },
  // 词汇 vocabulary
  { code: 'vocab_food',            name: '食物词汇',     category: 'vocabulary' },
  { code: 'vocab_family',          name: '家庭词汇',     category: 'vocabulary' },
  { code: 'vocab_daily',           name: '日常动词',     category: 'vocabulary' },
  // 听力 listening
  { code: 'listening_basic',       name: '基础对话听力', category: 'listening' },
  { code: 'listening_number',      name: '数字听力',     category: 'listening' },
  // 口语 speaking
  { code: 'speaking_greeting',     name: '问候口语',     category: 'speaking' },
  { code: 'speaking_self_intro',   name: '自我介绍口语', category: 'speaking' },
  // 写作 writing
  { code: 'writing_email',         name: '邮件写作',     category: 'writing' },
  { code: 'writing_sentence',      name: '句子写作',     category: 'writing' },
];

// ---- 题目（每道指向一个原子知识点）----
const tasks = [
  { topic: 'grammar_verb_tense',  prompt: '德语动词 "gehen" 第一人称单数现在时形式是？', answer: 'ich gehe' },
  { topic: 'grammar_noun_gender', prompt: '德语名词 "Haus" 的冠词是 der/die/das 中的哪个？', answer: 'das' },
  { topic: 'grammar_word_order',  prompt: '德语陈述句中，变位动词通常放在第几位？', answer: '第二位' },
  { topic: 'vocab_food',          prompt: '「苹果」的德语是？', answer: 'der Apfel' },
  { topic: 'vocab_family',        prompt: '「妈妈」的德语是？', answer: 'die Mutter' },
  { topic: 'vocab_daily',         prompt: '「去 / 走」的德语动词是？', answer: 'gehen' },
  { topic: 'listening_basic',     prompt: '德语问候语 "Hallo" 的意思是？', answer: '你好' },
  { topic: 'listening_number',    prompt: '德语数字 "zwei" 表示几？', answer: '2' },
  { topic: 'speaking_greeting',   prompt: '德语说再见常用哪个词？', answer: 'Tschüss' },
  { topic: 'speaking_self_intro', prompt: '德语自我介绍 "我叫..." 怎么说？', answer: 'Ich heiße ...' },
  { topic: 'writing_email',       prompt: '德语商务邮件开头 "尊敬的先生" 怎么写？', answer: 'Sehr geehrter Herr ...' },
  { topic: 'writing_sentence',    prompt: '德语句子结束用哪个标点符号？', answer: '.' },
];

async function seed() {
  // ---- 1) topics（原子知识点）----
  for (const t of topics) {
    await pool.query(
      `INSERT INTO topics (code, name, category) VALUES ($1,$2,$3)
       ON CONFLICT (code) DO NOTHING`,
      [t.code, t.name, t.category]
    );
  }
  console.log(`topics 完成（${topics.length} 个原子知识点）`);

  // ---- 2) tasks（按 code 查 topic id）----
  const topicIds: Record<string, number> = {};
  for (const t of topics) {
    const r = await pool.query('SELECT id FROM topics WHERE code=$1', [t.code]);
    topicIds[t.code] = r.rows[0].id;
  }
  for (const t of tasks) {
    await pool.query(
      `INSERT INTO tasks (topic_id, prompt, answer) VALUES ($1,$2,$3)
       ON CONFLICT DO NOTHING`,
      [topicIds[t.topic], t.prompt, t.answer]
    );
  }
  console.log(`tasks 完成（${tasks.length} 题）`);

  // ---- 3) 演示账号（保留，可重复执行）----
  const accounts = [
    { email: 'admin@gerro.test', password: 'admin123', role: 'admin' },
    { email: 'user@gerro.test',  password: 'user123',  role: 'user' },
  ];
  for (const a of accounts) {
    await pool.query(
      `INSERT INTO users (email, password_hash, role) VALUES ($1,$2,$3)
       ON CONFLICT (email) DO NOTHING`,
      [a.email, hashPassword(a.password), a.role]
    );
  }
  console.log('演示账号完成');

  await pool.end();
  console.log('种子数据全部完成');
}

seed().catch((e) => {
  console.error('seed 失败:', (e as Error).message);
  process.exit(1);
});