#pragma once
#include <string>
#include <chrono>

/**
 * 引擎对一个知识点在某一时刻计算出的学习状态 -纯数据
 * mastery_score 与 difficulty 均为 0.0 ~ 1.0。
 */
struct LearningState {
    double mastery_score = 0.0;                       // 掌握度 0.0 ~ 1.0
    double difficulty    = 0.0;                       // 推荐题目难度 0.0 ~ 1.0
    int    consecutive_correct = 0;                   // 连续正确次数
    std::chrono::system_clock::time_point next_review_at; // 下次复习时间（UTC）
    std::string recommendation = "not_enough_data";   // review_now / review_soon / continue / not_enough_data
};