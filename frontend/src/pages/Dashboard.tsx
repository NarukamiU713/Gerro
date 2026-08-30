import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Target, Book, PenTool, Headphones, Mic, BookOpen, CalendarClock, TrendingDown, Loader2, ArrowRight, Award } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const getArcPath = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
  const startRad = (startAngle - 90) * Math.PI / 180;
  const endRad = (endAngle - 90) * Math.PI / 180;
  const x1 = x + radius * Math.cos(startRad);
  const y1 = y + radius * Math.sin(startRad);
  const x2 = x + radius * Math.cos(endRad);
  const y2 = y + radius * Math.sin(endRad);
  const largeArc = Math.abs(endAngle - startAngle) > 180 ? 1 : 0;
  const sweep = startAngle > endAngle ? 0 : 1; 
  return {
    path: `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} ${sweep} ${x2} ${y2}`,
    length: 2 * Math.PI * radius * (Math.abs(startAngle - endAngle) / 360),
    startX: x1,
    startY: y1
  };
};

interface SkillItem { category: string; mastery: number; label?: string }
interface WeakTopic { code: string; name: string; mastery: number }
interface MasteredTopic { code: string; name: string; category: string }

interface DashboardData {
  skills: SkillItem[];
  weak_topics: WeakTopic[];
  due_reviews: number;
  mastered_topics: MasteredTopic[];
  mastered_count: number;
  has_data: boolean;
  avg_mastery: number;
  answered_tasks?: number;
}

const CATEGORY_META: Record<string, { name: string; color: string; Icon: any; radius: number }> = {
  grammar:    { name: '语法', color: '#F87171', Icon: Book, radius: 70 },
  writing:    { name: '写作', color: '#FBBF24', Icon: PenTool, radius: 95 },
  listening:  { name: '听力', color: '#60A5FA', Icon: Headphones, radius: 120 },
  speaking:   { name: '口语', color: '#22C55E', Icon: Mic, radius: 145 },
  vocabulary: { name: '词汇', color: '#A78BFA', Icon: BookOpen, radius: 170 },
};

// 雷达环显示顺序：语法 写作 听力 口语 词汇
const SKILL_ORDER = ['grammar', 'writing', 'listening', 'speaking', 'vocabulary'];

export default function Dashboard() {
  const navigate = useNavigate();
  const { isLoggedIn, isGuest, getToken, setShowLoginModal } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [activeRing, setActiveRing] = useState('grammar');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!isLoggedIn && !isGuest) return;
      try {
        setLoading(true);
        const res = await fetch('/api/dashboard', {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!res.ok) throw new Error('加载失败');
        const d = await res.json();
        setData(d);
      } catch (e: any) {
        setError(e.message || '加载失败');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [isLoggedIn, isGuest]);

  if (!isLoggedIn && !isGuest) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center font-['Noto_Sans_SC',sans-serif]">
        <Navbar />
        <div className="text-center">
          <p className="text-gray-500 mb-4">请先登录</p>
          <button onClick={() => setShowLoginModal(true)} className="bg-black text-white px-6 py-2.5 rounded-full text-sm font-medium">
            去登录
          </button>
        </div>
      </div>
    );
  }

  // 雷达环数据：后端 skills → 前端 meta
  const rings = (data?.skills || []).map((s) => {
    const meta = CATEGORY_META[s.category] || { name: s.category, color: '#9CA3AF', Icon: BookOpen, radius: 120 };
    return {
      id: s.category,
      name: meta.name,
      radius: meta.radius,
      startAngle: 180,
      // 掌握度 0~1 → 环的弧长（最大到 180°）
      score: Math.min(s.mastery, 1) * 1.8,
      color: meta.color,
      Icon: meta.Icon,
    };
  });

  // 按 SKILL_ORDER 重排雷达环（语法 写作 听力 口语 词汇）
  rings.sort((a, b) => SKILL_ORDER.indexOf(a.id) - SKILL_ORDER.indexOf(b.id));

  const radarAxes = [
    { angle: 0, label: 'B2' }, { angle: 60, label: 'B1' }, { angle: 120, label: 'A2' },
    { angle: 180, label: 'A1' }, { angle: 240, label: 'C2' }, { angle: 300, label: 'C1' },
  ].map(axis => {
    const rad = (axis.angle - 90) * (Math.PI / 180);
    return {
      x1: 200 + Math.cos(rad) * 40, y1: 200 + Math.sin(rad) * 40,
      x2: 200 + Math.cos(rad) * 175, y2: 200 + Math.sin(rad) * 175,
      labelX: 200 + Math.cos(rad) * 190, labelY: 200 + Math.sin(rad) * 190 + 4,
      label: axis.label,
    };
  });

  return (
    <div className="min-h-screen bg-[#fafafa] font-['Noto_Sans_SC',sans-serif] flex flex-col pt-16">
      <Navbar />

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="animate-spin text-gray-400" size={28} />
        </div>
      ) : error ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm">{error}</div>
        </div>
      ) : !data?.has_data ? (
        // 空状态：新用户无数据
        <div className="flex-1 max-w-[1300px] w-full mx-auto p-4 md:p-6 flex flex-col items-center justify-center">
          <div className="bg-white rounded-[1.5rem] border border-gray-100 p-10 text-center max-w-md w-full">
            <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Target size={24} className="text-gray-400" />
            </div>
            <h2 className="text-[17px] font-bold text-gray-900 mb-2">尚无足够数据</h2>
            <p className="text-[13px] text-gray-500 mb-6 leading-relaxed">
              完成几道练习后，这里会显示你的真实学习进度、掌握度雷达图与复习建议。
            </p>
            <button
              onClick={() => navigate('/tasks')}
              className="bg-black text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-gray-800 transition-colors inline-flex items-center gap-2"
            >
              开始练习 <ArrowRight size={15} />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 max-w-[1300px] w-full mx-auto p-4 md:p-6 flex flex-col lg:flex-row gap-5">
          {/* Left / Main Content */}
          <div className="flex-1 flex flex-col gap-4">
            {/* Top summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#FFF5F3] p-4 rounded-2xl relative overflow-hidden flex items-center gap-4 h-[88px]">
                <div className="w-12 h-12 bg-white rounded-xl border border-red-50 flex items-center justify-center flex-shrink-0 z-10 text-red-500 shadow-sm">
                  <Target size={24} />
                </div>
                <div className="flex-1 z-10">
                  <p className="text-[10px] font-semibold text-red-900/50 uppercase tracking-wider">平均掌握度</p>
                  <p className="text-[15px] font-bold text-gray-900 mt-1">{Math.round((data?.avg_mastery ?? 0) * 100)}%</p>
                  <div className="w-full bg-red-100 rounded-full h-1.5 overflow-hidden mt-2">
                    <div className="bg-red-500 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: mounted ? `${(data?.avg_mastery ?? 0) * 100}%` : '0%' }}></div>
                  </div>
                </div>
              </div>

              <div className="bg-[#FFFAF0] p-4 rounded-2xl relative overflow-hidden flex items-center gap-4 h-[88px]">
                <div className="w-12 h-12 bg-white rounded-xl border border-yellow-50 flex items-center justify-center flex-shrink-0 z-10 text-yellow-500 shadow-sm">
                  <CalendarClock size={24} />
                </div>
                <div className="flex-1 z-10">
                  <p className="text-[10px] font-semibold text-yellow-900/50 uppercase tracking-wider">今日待复习</p>
                  <p className="text-[15px] font-bold text-gray-900 mt-1">{data.due_reviews} 个知识点</p>
                  <div className="w-full bg-yellow-100 rounded-full h-1.5 overflow-hidden mt-2">
                    <div className="bg-yellow-500 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: Math.min(data.due_reviews * 10, 100) + "%" }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Radar */}
            <div className="bg-white rounded-[1.5rem] p-5">
              <h2 className="text-[18px] font-bold text-gray-900 mb-4 tracking-tight">学习进度雷达</h2>
              <div className="flex flex-col md:flex-row items-start gap-6">
                <div className="bg-[#FAFAFA] rounded-2xl border border-gray-100 flex flex-col items-center justify-center p-5">
                  <svg width="100%" height="100%" viewBox="0 0 400 400" className="max-w-[320px] max-h-[320px] overflow-visible">
                    {radarAxes.map((axis, i) => (
                      <g key={i}>
                        <line x1={axis.x1} y1={axis.y1} x2={axis.x2} y2={axis.y2} stroke="#F3F4F6" strokeWidth="1.5" strokeDasharray="4 4" />
                        <text x={axis.labelX} y={axis.labelY} fill="#D1D5DB" fontSize="11" fontWeight="600" textAnchor="middle">{axis.label}</text>
                      </g>
                    ))}
                    {rings.map((ring, i) => {
                      const targetAngle = 180 - ring.score * 60;
                      const arc = getArcPath(200, 200, ring.radius, ring.startAngle, targetAngle);
                      const isActive = activeRing === ring.id;
                      const strokeWidth = isActive ? 16 : 8;
                      const ringOpacity = isActive ? 1 : 0.2;
                      const bgRingOpacity = isActive ? 1 : 0.5;
                      const Icon = ring.Icon;
                      return (
                        <g key={i} className="cursor-pointer" onClick={() => setActiveRing(ring.id)}>
                          <circle cx="200" cy="200" r={ring.radius} fill="none" stroke="#F3F4F6" strokeWidth={strokeWidth} opacity={bgRingOpacity} className="transition-all duration-300" />
                          <path d={arc.path} fill="none" stroke={ring.color} strokeWidth={strokeWidth} strokeLinecap="round"
                            strokeDasharray={arc.length} strokeDashoffset={mounted ? 0 : arc.length}
                            opacity={ringOpacity} className="transition-all duration-700 ease-out" />
                          <text x={isActive ? arc.startX - 32 : arc.startX - 16} y={arc.startY + 4}
                            fill={isActive ? ring.color : '#9CA3AF'} fontSize="12" fontWeight={isActive ? 'bold' : '500'} textAnchor="end"
                            className="transition-all duration-300">
                            {ring.name}
                          </text>
                          {isActive && (
                            <foreignObject x={arc.startX - 28} y={arc.startY - 10} width="20" height="20">
                              <div className="w-full h-full rounded-full flex items-center justify-center text-white shadow-sm" style={{ backgroundColor: ring.color }}>
                                <Icon size={12} strokeWidth={2.5} />
                              </div>
                            </foreignObject>
                          )}
                        </g>
                      );
                    })}
                    <circle cx="200" cy="200" r="45" fill="white" />
                    <text x="200" y="188" fill="#9ca3af" fontSize="10" fontWeight="700" textAnchor="middle" letterSpacing="1">平均掌握</text>
                    <text x="200" y="222" fill="#111827" fontSize="36" fontWeight="bold" textAnchor="middle">{Math.round((data?.avg_mastery ?? 0) * 100)}%</text>
                  </svg>
                  {/* 图例：竖排 + 进度条，贴在雷达图下方 */}
                  <div className="w-full flex flex-col gap-2 mt-4 pt-3 border-t border-gray-100">
                    {rings.map((ring) => (
                      <div key={ring.id} className="flex items-center gap-2" onClick={() => setActiveRing(ring.id)}>
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ring.color }} />
                        <span className="text-[12px] font-medium text-gray-600 w-8 shrink-0">{ring.name}</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(ring.score / 1.8) * 100}%`, backgroundColor: ring.color }}></div>
                        </div>
                        <span className="text-[12px] font-bold text-gray-900 w-10 text-right">{Math.round((ring.score / 1.8) * 100)}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 右侧：已掌握知识点 */}
                <div className="flex-1 w-full">
                  <div className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="text-[14px] font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Award size={16} className="text-emerald-400" /> 已掌握知识点
                      <span className="text-[11px] font-medium text-gray-400 ml-auto">{data?.mastered_count ?? 0} 个</span>
                    </h3>
                    {(data?.mastered_topics?.length ?? 0) === 0 ? (
                      <p className="text-[12px] text-gray-400">完成更多练习，掌握度达到 70% 会显示在这里</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {data?.mastered_topics?.map((t) => (
                          <span key={t.code} className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-[12px] font-medium px-3 py-1.5 rounded-full border border-emerald-100">
                            <Award size={12} className="text-emerald-500" />
                            {t.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-full lg:w-[320px] flex flex-col gap-4 shrink-0">
            {/* Weak topics */}
            <div className="bg-white rounded-[1.5rem] p-5">
              <h2 className="text-[16px] font-bold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingDown size={16} className="text-red-400" /> 薄弱知识点
              </h2>
              {data.weak_topics.length === 0 ? (
                <p className="text-[12px] text-gray-400">暂无薄弱知识点</p>
              ) : (
                <div className="space-y-3">
                  {data.weak_topics.map((t) => (
                    <div key={t.code} className="bg-[#FAFAFA] p-3 rounded-2xl border border-gray-100">
                      <p className="text-[13px] font-bold text-gray-800 mb-1.5">{t.name}</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-red-400 h-full rounded-full" style={{ width: `${t.mastery * 100}%` }}></div>
                        </div>
                        <span className="text-[11px] font-bold text-gray-500">{Math.round(t.mastery * 100)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* CTA */}
            <div className="bg-[#5C67F5] p-5 rounded-2xl text-white relative overflow-hidden shrink-0">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 blur-xl rounded-full translate-x-1/3 -translate-y-1/3"></div>
              <p className="text-[10px] text-white/80 font-bold mb-1 tracking-wider uppercase">继续练习</p>
              <h4 className="font-bold text-[15px] leading-snug mb-4 relative z-10">
                完成更多题目，你的掌握度雷达会实时变化
              </h4>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/tasks')}
                className="w-full bg-white text-[#5C67F5] font-bold py-2.5 rounded-full text-[12px] shadow-sm hover:bg-white/90 transition-colors relative z-10 cursor-pointer"
              >
                去练习
              </motion.button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}