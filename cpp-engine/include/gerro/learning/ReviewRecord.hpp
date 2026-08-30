#pragma once
#include <string>
#include <chrono>

/**
 * 一条答题记录 -纯数据，不包含任何计算逻辑
 * 每道题的每一次作答（attempt）就是一条记录。
 */
struct ReviewRecord {
    std::string topic_id;                                       // 属于哪个知识点
    bool        correct = false;                                // 是否答对
    int         response_time_ms = 0;                           // 用时（毫秒）
    std::chrono::system_clock::time_point reviewed_at;          // 作答时间点

    ReviewRecord(const std::string& topic, bool c, int ms, std::chrono::system_clock::time_point tp)
        : topic_id(topic), correct(c), response_time_ms(ms), 
          reviewed_at(tp) {}
};