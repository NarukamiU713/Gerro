#include <iostream>
#include <string>
#include <vector>
#include <chrono>
#include <sstream>
#include <iomanip>
#include <nlohmann/json.hpp>

#include "gerro/learning/ReviewRecord.hpp"
#include "gerro/learning/LearningState.hpp"
#include "gerro/learning/LearningEngine.hpp"

using json = nlohmann::json;
using gerro::learning::LearningEngine;

// 工具函数：将 ISO 8601 字符串解析为 system_clock::time_point
std::chrono::system_clock::time_point parse_iso8601(const std::string& str) {
    if (str.empty()) {
        return std::chrono::system_clock::now();
    }
    std::tm tm = {};
    std::istringstream ss(str);
    // 处理带 'Z' 或常规的 ISO 格式
    ss >> std::get_time(&tm, "%Y-%m-%dT%H:%M:%S");
    if (ss.fail()) {
        // 如果解析失败，fallback 到当前时间
        return std::chrono::system_clock::now();
    }
    // 转为 UTC time_point (mktime 会受本地时区影响，gmtime 反向处理或 timegm)
#if defined(_WIN32)
    time_t t = _mkgmtime(&tm);
#else
    time_t t = timegm(&tm);
#endif
    return std::chrono::system_clock::from_time_t(t);
}

// 工具函数：将 time_point 格式化为 ISO 8601 UTC 字符串
std::string format_iso8601(std::chrono::system_clock::time_point tp) {
    std::time_t t = std::chrono::system_clock::to_time_t(tp);
    std::tm tm = *std::gmtime(&t);
    std::ostringstream ss;
    ss << std::put_time(&tm, "%Y-%m-%dT%H:%M:%SZ");
    return ss.str();
}

int main() {
    // 提升 I/O 效率
    std::ios_base::sync_with_stdio(false);
    std::cin.tie(nullptr);

    try {
        // 1. 从 stdin 接收 JSON 输入
        json req;
        std::cin >> req;

        std::string topic_id = req.value("topic_id", "");
        std::vector<ReviewRecord> records;

        // 2. 转换答题历史
        if (req.contains("history") && req["history"].is_array()) {
            for (const auto& item : req["history"]) {
                bool correct = item.value("correct", false);
                int response_time_ms = item.value("response_time_ms", 0);
                std::string time_str = item.value("attempted_at", "");
                
                auto reviewed_at = parse_iso8601(time_str);
                records.emplace_back(topic_id, correct, response_time_ms, reviewed_at);
            }
        }

        // 3. 核心计算
        LearningEngine engine;
        LearningState state = engine.analyze(records);

        // 4. 构建返回 JSON
        json res = {
            {"status", "ok"},
            {"mastery_score", state.mastery_score},
            {"difficulty", state.difficulty},
            {"consecutive_correct", state.consecutive_correct},
            {"recommendation", state.recommendation},
            {"next_review_at", format_iso8601(state.next_review_at)},
            {"error", nullptr}
        };

        std::cout << res.dump() << "\n";
        return 0;

    } catch (const std::exception& e) {
        // 异常处理：返回结构化错误信息，供 Node 端捕获
        json err_res = {
            {"status", "error"},
            {"mastery_score", nullptr},
            {"difficulty", nullptr},
            {"consecutive_correct", 0},
            {"recommendation", "error"},
            {"next_review_at", nullptr},
            {"error", e.what()}
        };
        std::cout << err_res.dump() << "\n";
        return 1;
    }
}