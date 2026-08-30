#include <gtest/gtest.h>
#include <chrono>
#include <vector>
#include "gerro/learning/ReviewRecord.hpp"
#include "gerro/learning/LearningState.hpp"
#include "gerro/learning/LearningEngine.hpp"

using gerro::learning::LearningEngine;

// 辅助函数：造一条答题记录。
// correct=是否答对, ms=用时, daysAgo=几天前答的
ReviewRecord makeRecord(bool correct, int ms, int daysAgo) {
    auto tp = std::chrono::system_clock::now() - std::chrono::hours(24 * daysAgo);
    return ReviewRecord("topic-x", correct, ms, tp);
}

// 用例 1：空输入 → 引擎必须返回 not_enough_data，且掌握度为 0
TEST(EngineTest, EmptyInputReturnsNotEnoughData) {
    LearningEngine engine;               // 1. 建引擎
    std::vector<ReviewRecord> records;   // 2. 空记录
    auto state = engine.analyze(records); // 3. 调引擎
    EXPECT_EQ(state.recommendation, "not_enough_data"); // 4. 断言建议
    EXPECT_EQ(state.mastery_score, 0.0);                // 5. 断言掌握度
}

// 用例 2：全对 4 题 → 连续正确=4，掌握度应高于 0.8
TEST(EngineTest, AllCorrectRaisesMastery) {
    LearningEngine engine;
    std::vector<ReviewRecord> records = {
        makeRecord(true, 3000, 5),
        makeRecord(true, 2500, 4),
        makeRecord(true, 2200, 3),
        makeRecord(true, 2000, 1),
    };
    auto state = engine.analyze(records);
    EXPECT_EQ(state.consecutive_correct, 4);   // 连续对 4 次
    EXPECT_GT(state.mastery_score, 0.8);       // 掌握度 > 0.8（GT = greater than）
}
// 用例 3：3 对 1 错 → 连续正确=3，掌握度应低于全对场景
TEST(EngineTest, WrongAnswerLowersMastery) {
    LearningEngine engine;
    // 对照组：全对 4 题（复刻用例 2 的数据）
    std::vector<ReviewRecord> allOk = {
        makeRecord(true, 3000, 5),
        makeRecord(true, 2500, 4),
        makeRecord(true, 2200, 3),
        makeRecord(true, 2000, 1),
    };
    // 测试组：3 对 1 错（参考 demo 场景 2）
    std::vector<ReviewRecord> withWrong = {
        makeRecord(false, 3000, 4),
        makeRecord(true,  2000, 4),
        makeRecord(true,  4000, 3),
        makeRecord(true,  2500, 3),
    };
    auto okState    = engine.analyze(allOk);
    auto wrongState = engine.analyze(withWrong);

    EXPECT_EQ(wrongState.consecutive_correct, 3);             // 连续对 3 次
    EXPECT_LT(wrongState.mastery_score, okState.mastery_score); // 有错 → 掌握度更低
}

// 用例 4：2 错 + 慢答题 → 掌握度显著下降、连续对重置
// 注意：difficulty 按你的定义是"推荐题目难度"，答对越多越高，
// 所以这里不断言 difficulty 最高，只断言掌握度低。
TEST(EngineTest, TwoWrongsAndSlowLowerMastery) {
    LearningEngine engine;
    std::vector<ReviewRecord> records = {
        makeRecord(true,  1000,  3),  // 3 天前，答对
        makeRecord(false, 35000, 2),  // 2 天前，答错 + 超时
        makeRecord(false, 6000,  1),  // 1 天前，答错
        makeRecord(true,  2500,  1),  // 1 天前，答对
    };
    auto state = engine.analyze(records);

    EXPECT_EQ(state.consecutive_correct, 1);      // 最后一条答对 → 连续对 1
    EXPECT_LT(state.mastery_score, 0.6);          // 2 次错误把掌握度压到 0.6 以下
    EXPECT_GT(state.mastery_score, 0.0);          // 但不能是负的
}

// 用例 5：4 题全错（边界）→ 连续正确清零、掌握度跌破 0.5
TEST(EngineTest, AllWrongResetsStreak) {
    LearningEngine engine;
    std::vector<ReviewRecord> records = {
        makeRecord(false, 3000, 4),
        makeRecord(false, 2500, 3),
        makeRecord(false, 2200, 2),
        makeRecord(false, 2000, 1),
    };
    auto state = engine.analyze(records);

    EXPECT_EQ(state.consecutive_correct, 0);   // 全错 → 连续对 0
    EXPECT_LT(state.mastery_score, 0.5);       // 掌握度应明显低于中性起点 0.5
}

// 用例 6：非法负耗时（边界）→ 不崩溃，且结果仍合理
TEST(EngineTest, NegativeResponseTimeDoesNotCrash) {
    LearningEngine engine;
    std::vector<ReviewRecord> records = {
        makeRecord(true, -100, 1),   // 非法：负耗时
    };
    // 只要 analyze 不崩溃、不抛异常，这条用例就是有效测试
    auto state = engine.analyze(records);

    EXPECT_GT(state.mastery_score, 0.5);   // 答对 → 掌握度仍应上升（负耗时被当"快答"）
    EXPECT_GE(state.consecutive_correct, 0);
}