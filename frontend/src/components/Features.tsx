import { motion } from 'motion/react';
import { BookOpen, Target, Sparkles } from 'lucide-react';

export default function Features() {
  const features = [
    {
      icon: <BookOpen size={24} />,
      title: "自学友好，路径清晰",
      description: "专为自学者设计的课程体系，从 A1 到 C1，告别迷茫，步步为营。根据欧洲语言标准（CEFR）设计完整学习体系，从基础交流到学术德语，每一步都有明确目标和学习任务。"
    },
    {
      icon: <Target size={24} />,
      title: "智能反馈，精准提升",
      description: "内置语法检查与作文评估，即时纠正错误，像私人外教一样伴你左右，逐步掌握词汇、语法、听说读写能力。"
    },
    {
      icon: <Sparkles size={24} />,
      title: "你的私人 AI 德语导师",
      description: "通过AI算法科学地复习巩固核心知识，并获得专业人工口语评分，精准发现发音、表达和语法问题。"
    }
  ];

  return (
    <section className="pt-24 pb-8 px-6 bg-transparent relative z-20 h-full w-full flex flex-col items-center justify-start md:justify-center overflow-y-auto no-scrollbar">
      <div className="max-w-6xl mx-auto w-full mt-auto mb-auto md:my-auto">
        <div className="mb-10 text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-2xl md:text-4xl font-bold tracking-tight text-[#1a1a1a] mb-4"
          >
            为什么选择 Gerro
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-gray-500 text-sm md:text-base max-w-xl mx-auto leading-relaxed"
          >
            打破高价的语言班费用和传统的死记硬背，<br className="hidden sm:block" />通过内置的AI助手为你打造全新的德语学习体验。
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 + 0.2, duration: 0.6 }}
              className="group bg-white border border-gray-100 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-gray-200 transition-all duration-300 relative overflow-hidden flex flex-col justify-between"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div className="relative z-10 flex flex-col items-start h-full">
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-gray-800 mb-5 shadow-sm group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-lg md:text-xl text-gray-900 font-semibold mb-2 tracking-tight">{feature.title}</h3>
                <p className="text-gray-500 leading-relaxed text-sm">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
