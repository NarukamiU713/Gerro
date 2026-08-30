#include <iostream>
#include <vector>
#include <chrono>
#include "gerro/learning/ReviewRecord.hpp"
#include "gerro/learning/LearningState.hpp"
#include "gerro/learning/LearningEngine.hpp"

using gerro::learning::LearningEngine;

int main() {
    LearningEngine engine;
    auto now = std::chrono::system_clock::now();

    // 场景 1：全对，间隔应逐次拉长
    {
        std::vector<ReviewRecord> rs = {
            ReviewRecord("topic-a", true, 3000, now - std::chrono::hours(24 * 5)),
            ReviewRecord("topic-a", true, 2500, now - std::chrono::hours(24 * 5)),
            ReviewRecord("topic-a", true, 2200, now - std::chrono::hours(24 * 3)),
            ReviewRecord("topic-a", true, 2000, now - std::chrono::hours(24 * 4)),
        };
        auto s = engine.analyze(rs);
        std::cout << "[全对4题，5天前第一次学习] 掌握度=" << s.mastery_score
                  << " 难度=" << s.difficulty
                  << " 连续对=" << s.consecutive_correct
                  << " 建议=" << s.recommendation << "\n";
    }

    // 场景 2：有错，掌握度应显著更低、间隔重置
    {
        auto now = std::chrono::system_clock::now();
        std::vector<ReviewRecord> rs = {
            ReviewRecord("topic-b", false,  3000, now - std::chrono::hours(24 * 4)),
            ReviewRecord("topic-b", true,  2000, now - std::chrono::hours(24 * 4)),
            ReviewRecord("topic-b", true, 4000, now - std::chrono::hours(24 * 3)),
            ReviewRecord("topic-b", true,  2500, now - std::chrono::hours(24 * 3)),
        };
        auto s = engine.analyze(rs);
        std::cout << "[有错1题，1天前第一次学习] 掌握度=" << s.mastery_score
                  << " 难度=" << s.difficulty
                  << " 连续对=" << s.consecutive_correct
                  << " 建议=" << s.recommendation << "\n";
    }

    // 场景 3：有错*2，掌握度应显著更低、间隔重置
    {
        std::vector<ReviewRecord> rs = {
            ReviewRecord("topic-c", true,  1000, now - std::chrono::hours(24 * 3)),
            ReviewRecord("topic-c", false, 35000, now - std::chrono::hours(24 * 2)),
            ReviewRecord("topic-c", false, 6000, now - std::chrono::hours(24 * 1)),
            ReviewRecord("topic-c", true,  2500, now - std::chrono::hours(24 * 1)),
        };
        auto s = engine.analyze(rs);
        std::cout << "[有错2题，3天前第一次学习] 掌握度=" << s.mastery_score
                  << " 难度=" << s.difficulty
                  << " 连续对=" << s.consecutive_correct
                  << " 建议=" << s.recommendation << "\n";
    }

    // 场景 4：空输入，应返回 not_enough_data 而非崩溃
    {
        std::vector<ReviewRecord> rs;
        auto s = engine.analyze(rs);
        std::cout << "[空输入] 建议=" << s.recommendation << " 掌握度=" << s.mastery_score << "\n";
    }

    return 0;
}