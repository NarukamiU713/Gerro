#include "gerro/learning/LearningEngine.hpp"
#include <algorithm>
#include <cmath>

namespace gerro::learning {

namespace {
// ---- v1 规则参数（第 2 周再集中到配置对象）----
constexpr double kEwmaAlpha      = 0.3;   // 掌握度 EWMA 权重（基础更新速度）
constexpr int    kSlowMs         = 30000; // 超过 30 秒算"慢答题"
constexpr double kSlowPenalty    = 0.5;   // 慢答惩罚 影响慢答题掌握度涨幅
constexpr double kMasteryThresh  = 0.4;   // 低于该阈值复习间隔减半
constexpr double kDiffThresh     = 0.6;   // 难度判定阈值
constexpr double kRecencyWeight  = 1.2;   // 近期记录额外权重
}

LearningState LearningEngine::analyze(const std::vector<ReviewRecord>& records) const {
    LearningState st;

    // 空输入：不崩，明确告知"数据不足"
    if (records.empty()) {
        st.recommendation = "not_enough_data";
        return st;
    }

    double mastery = 0.5; // 中性起点
    int correct_streak = 0;

    // 找到最近的记录时间，用于算掌握度加权和下一次复习时间点
    auto latest_record_time = records.back().reviewed_at;

    for (const auto& r : records) {
        bool correct = r.correct;
        bool slow = r.response_time_ms >= kSlowMs;

        // 慢答题：算半对 / 本来就错
        double outcome = correct ? 1.0 : 0.0;
        if (correct == 1.0 && slow) outcome = 1.0 - kSlowPenalty;

        // EWMA：mastery = mastery + alpha * (outcome - mastery)
        // 近期记录权重大：用距当前时间的衰减
        double ageDays = std::chrono::duration<double>(latest_record_time - r.reviewed_at).count() / 86400.0;
        double weight = 1.0 / (1.0 + ageDays * 0.1); // 越旧权重越小
        mastery += kEwmaAlpha * weight * (outcome - mastery); // 如果答错掌握度回退

        // 连续正确计数：只统计最近的连续（从最新往前）
        // 简化：v1 先全体遍历，最后用最新一次重置逻辑
        if (correct) ++correct_streak;
        else correct_streak = 0;
    }

    st.mastery_score = std::clamp(mastery, 0.0, 1.0);

    // 难度：答对/快答越多难度越高
    int passes = 0, fasts = 0;
    for (const auto& r : records) {
        if (r.correct) ++passes;
        if (r.response_time_ms <= kSlowMs) ++fasts;
    }
    st.difficulty = std::clamp(
        static_cast<double>(passes) / records.size() * 0.7 +
        static_cast<double>(fasts) / records.size() * 0.3,
        0.0, 1.0);

    // 通过连对情况得出下一次复习的建议间隔（简化版，第 1 周够用）
    st.consecutive_correct = correct_streak;
    auto base_interval = std::chrono::hours(24 * 1);
    if      (correct_streak <= 1) base_interval = std::chrono::hours(24 * 1);
    else if (correct_streak == 2) base_interval = std::chrono::hours(24 * 2);
    else if (correct_streak == 3) base_interval = std::chrono::hours(24 * 4);
    else                          base_interval = std::chrono::hours(24 * 7);

    // 掌握度低 -> 间隔减半
    if (st.mastery_score < kMasteryThresh) base_interval /= 2;

    st.next_review_at = latest_record_time + base_interval;

    // 更新三档学习建议
    auto now_sys = std::chrono::system_clock::now();
    if (st.next_review_at <= now_sys) st.recommendation = "review_now";
    else if (st.next_review_at - now_sys <= std::chrono::hours(24)) st.recommendation = "review_soon";
    else st.recommendation = "continue";

    return st;
}

} // namespace gerro::learning