import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle, XCircle, Loader2, Clock } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';

interface TaskItem {
  id: number;
  prompt: string;
  answer: string;
  topic_code: string;
  topic_name: string;
  category: string;
}

interface AttemptResult {
  correct: boolean;
  expected_answer: string;
  mastery_score: number | null;
  next_review_at: string | null;
  recommendation: string;
  consecutive_correct: number;
}

const RECOMMENDATION_LABEL: Record<string, string> = {
  review_now: '需要立即复习',
  review_soon: '即将需要复习',
  continue: '可以继续学习新内容',
  not_enough_data: '数据不足',
};

export default function TaskView() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const [task, setTask] = useState<TaskItem | null>(null);
  const [answer, setAnswer] = useState('');
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [elapsed, setElapsed] = useState(0);

  // 加载题目（从列表接口找当前题）
  useEffect(() => {
    const loadTask = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/tasks', {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!res.ok) throw new Error('加载题目失败');
        const data = await res.json();
        const found = (data.tasks || []).find((t: any) => t.id === parseInt(taskId || '0', 10));
        if (!found) throw new Error('题目不存在');
        setTask(found);
        setStartTime(Date.now());
      } catch (e: any) {
        setError(e.message || '加载失败');
      } finally {
        setLoading(false);
      }
    };
    if (taskId) loadTask();
  }, [taskId]);

  useEffect(() => {
    if (!startTime) return;
    const t = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(t);
  }, [startTime]);

  const handleSubmit = async () => {
    if (!answer.trim() || !task) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`/api/tasks/${task.id}/attempts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          user_answer: answer.trim(),
          response_time_ms: Date.now() - startTime,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '提交失败');
      setResult(data);
    } catch (e: any) {
      setError(e.message || '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center font-['Noto_Sans_SC',sans-serif]">
        <Navbar />
        <Loader2 className="animate-spin text-gray-400" size={28} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] font-['Noto_Sans_SC',sans-serif] flex flex-col pt-16">
      <Navbar />
      <div className="flex-1 max-w-[720px] w-full mx-auto p-4 md:p-6">
        <button
          onClick={() => navigate('/tasks')}
          className="flex items-center gap-1.5 text-gray-500 hover:text-black transition-colors mb-6 text-sm font-medium"
        >
          <ArrowLeft size={15} /> 返回题目列表
        </button>

        {error && !task && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm">{error}</div>
        )}

        {task && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8"
          >
            {/* Header */}
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-gray-100 text-gray-600 text-[11px] font-bold px-2.5 py-1 rounded-full">
                {task.topic_name}
              </span>
              <span className="text-gray-300 text-[11px] flex items-center gap-1">
                <Clock size={12} /> 已用时 <span className="font-bold text-gray-500 tabular-nums">{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</span></span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 leading-snug mb-6">
              {task.prompt}
            </h1>

            {/* Answer input */}
            <div className="mb-4">
              <label className="block text-[13px] font-medium text-gray-700 mb-2">你的答案</label>
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={!!result}
                placeholder="输入德语答案..."
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all text-sm disabled:bg-gray-50"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={submitting || !answer.trim() || !!result}
              className={`w-full py-3.5 rounded-xl font-bold transition-all text-[15px] ${
                submitting || !answer.trim() || result
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-black text-white hover:bg-gray-800'
              }`}
            >
              {submitting ? '计算中...' : result ? '已提交' : '提交答案'}
            </button>

            {/* Result */}
            {result && (
              <div className="mt-6">
                <div className={`flex items-center gap-3 p-4 rounded-2xl ${result.correct ? 'bg-green-50' : 'bg-red-50'}`}>
                  {result.correct ? (
                    <CheckCircle size={22} className="text-green-600 shrink-0" />
                  ) : (
                    <XCircle size={22} className="text-red-600 shrink-0" />
                  )}
                  <div>
                    <p className={`font-bold text-[15px] ${result.correct ? 'text-green-800' : 'text-red-800'}`}>
                      {result.correct ? '回答正确！' : '回答错误'}
                    </p>
                    {!result.correct && (
                      <p className="text-[13px] text-red-700 mt-0.5">正确答案：{result.expected_answer}</p>
                    )}
                  </div>
                </div>

                {/* 引擎结果：掌握度/复习建议 */}
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="bg-gray-50 rounded-2xl p-4 text-center">
                    <p className="text-[11px] text-gray-400 font-bold mb-1">掌握度</p>
                    <p className="text-xl font-extrabold text-gray-900">
                      {result.mastery_score != null ? `${Math.round(result.mastery_score * 100)}%` : '—'}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-2xl p-4 text-center">
                    <p className="text-[11px] text-gray-400 font-bold mb-1">连续正确</p>
                    <p className="text-xl font-extrabold text-gray-900">{result.consecutive_correct}</p>
                  </div>
                  <div className="bg-gray-50 rounded-2xl p-4 text-center">
                    <p className="text-[11px] text-gray-400 font-bold mb-1">复习建议</p>
                    <p className="text-[13px] font-bold text-gray-900 mt-1.5">
                      {RECOMMENDATION_LABEL[result.recommendation] || result.recommendation}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/tasks')}
                  className="mt-4 w-full py-3 rounded-xl font-bold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-sm"
                >
                  继续练习
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}