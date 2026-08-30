#pragma once
#include <vector>
#include <string>
#include <chrono>
#include "gerro/learning/ReviewRecord.hpp"
#include "gerro/learning/LearningState.hpp"

namespace gerro::learning {
/**
 * 学习状态引擎
 * 纯计算、无 I/O、无副作用：输入一组答题记录，输出一个 LearningState
 *
 * 注意：接口用 const std::vector<ReviewRecord>&（C++17）
 */

class LearningEngine {
public:
    /**
     * 分析一组答题记录，计算学习状态
     * 
     * @param records 该知识点的所有答题记录
     *                必须按 reviewed_at 升序排列（从旧到新）
     *                这是前置条件，调用方必须保证。
     * 
     * @pre   records 已按 reviewed_at 升序排列
     * @post  返回的 LearningState 有效
     */
    LearningState analyze(const std::vector<ReviewRecord>& records) const;
};

} // namespace gerro::learning