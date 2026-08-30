import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BookOpen, ChevronRight, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';

interface TaskItem {
  id: number;
  prompt: string;
  status: string;
  topic_code: string;
  topic_name: string;
  category: string;
}

const CATEGORY_LABEL: Record<string, string> = {
  grammar: '语法',
  vocabulary: '词汇',
  listening: '听力',
  speaking: '口语',
  writing: '写作',
};

const CATEGORY_COLOR: Record<string, string> = {
  grammar: 'bg-red-50 text-red-600 border-red-100',
  vocabulary: 'bg-purple-50 text-purple-600 border-purple-100',
  listening: 'bg-blue-50 text-blue-600 border-blue-100',
  speaking: 'bg-green-50 text-green-600 border-green-100',
  writing: 'bg-yellow-50 text-yellow-600 border-yellow-100',
};

export default function Tasks() {
  const navigate = useNavigate();
  const { isLoggedIn, isGuest, getToken, setShowLoginModal } = useAuth();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTasks = async () => {
      if (!isLoggedIn && !isGuest) return;
      try {
        setLoading(true);
        const res = await fetch('/api/tasks', {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!res.ok) throw new Error('获取题目失败');
        const data = await res.json();
        setTasks(data.tasks || []);
      } catch (e: any) {
        setError(e.message || '加载失败');
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [isLoggedIn, isGuest]);

  if (!isLoggedIn && !isGuest) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center font-['Noto_Sans_SC',sans-serif]">
        <Navbar />
        <div className="text-center">
          <p className="text-gray-500 mb-4">请先登录</p>
          <button
            onClick={() => setShowLoginModal(true)}
            className="bg-black text-white px-6 py-2.5 rounded-full text-sm font-medium"
          >
            去登录
          </button>
        </div>
      </div>
    );
  }

  // 按 category 分组
  const groups: Record<string, TaskItem[]> = {};
  for (const t of tasks) {
    (groups[t.category] = groups[t.category] || []).push(t);
  }

  return (
    <div className="min-h-screen bg-[#fafafa] font-['Noto_Sans_SC',sans-serif] flex flex-col pt-16">
      <Navbar />
      <div className="flex-1 max-w-[1100px] w-full mx-auto p-4 md:p-6">
        <h1 className="text-[22px] font-bold text-gray-900 mb-1">练习题目</h1>
        <p className="text-[13px] text-gray-500 mb-6">选择一道题开始练习，答题后你的掌握度会实时更新</p>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-gray-400" size={28} />
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm">{error}</div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groups).map(([cat, items]) => (
              <div key={cat}>
                <h2 className="text-[15px] font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <BookOpen size={15} className="text-gray-400" />
                  {CATEGORY_LABEL[cat] || cat}
                  <span className="text-[11px] font-medium text-gray-400">({items.length} 题)</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {items.map((t) => (
                    <motion.button
                      key={t.id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate(`/tasks/${t.id}`)}
                      className="bg-white border border-gray-100 rounded-2xl p-4 text-left hover:border-gray-300 transition-colors shadow-sm cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border mb-2 ${CATEGORY_COLOR[cat] || 'bg-gray-100 text-gray-500'}`}>
                            {t.topic_name}
                          </span>
                          <p className="text-[14px] font-medium text-gray-800 leading-snug">{t.prompt}</p>
                        </div>
                        <ChevronRight size={16} className="text-gray-300 mt-1 shrink-0" />
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            ))}
            {tasks.length === 0 && (
              <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center text-gray-400 text-sm">
                暂无题目，请先运行 seed 数据
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}