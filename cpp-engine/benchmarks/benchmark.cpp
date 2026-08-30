// Gerro Learning Engine Benchmark
// Measures analyze() cost at 1k / 10k / 100k records.
//  - Mode A: single analyze() over all N records (batch analysis)
//  - Mode B: incremental rebuild: analyze() called N times, growing the record set
//            by one each time (approximates "recompute state after each answer")
// Build & run:
//   cmake --build build --target benchmark
//   ./build/benchmark
#include <chrono>
#include <cstdint>
#include <iostream>
#include <random>
#include <string>
#include <vector>

#include "gerro/learning/ReviewRecord.hpp"
#include "gerro/learning/LearningEngine.hpp"

// ReviewRecord is in the global namespace (see ReviewRecord.hpp)
using gerro::learning::LearningEngine;
using Clock = std::chrono::steady_clock;

namespace {

// Generate N synthetic review records with increasing timestamps.
std::vector<ReviewRecord> make_records(std::size_t n, unsigned seed = 42) {
    std::mt19937 rng(seed);
    std::uniform_int_distribution<int> coin(0, 1);
    std::uniform_int_distribution<int> ms(1000, 30000);

    std::vector<ReviewRecord> out;
    out.reserve(n);
    auto base = std::chrono::system_clock::now() - std::chrono::hours(24 * 365);
    for (std::size_t i = 0; i < n; ++i) {
        bool correct = coin(rng) == 1;
        int resp_ms = ms(rng);
        auto tp = base + std::chrono::minutes(static_cast<long long>(i));
        out.emplace_back("grammar_verb_tense", correct, resp_ms, tp);
    }
    return out;
}

// Mode A: one analyze() over all N records.
double run_mode_a(const std::vector<ReviewRecord>& records) {
    LearningEngine engine;
    auto t0 = Clock::now();
    auto state = engine.analyze(records);
    auto t1 = Clock::now();
    (void)state;
    return std::chrono::duration<double, std::micro>(t1 - t0).count();
}

// Mode B: N analyze() calls, record set grows by one each time.
// Returns total microseconds across all calls.
double run_mode_b(const std::vector<ReviewRecord>& records) {
    LearningEngine engine;
    std::vector<ReviewRecord> growing;
    growing.reserve(records.size());
    auto t0 = Clock::now();
    for (const auto& r : records) {
        growing.push_back(r);
        auto state = engine.analyze(growing);
        (void)state;
    }
    auto t1 = Clock::now();
    return std::chrono::duration<double, std::micro>(t1 - t0).count();
}

} // namespace

int main() {
    std::cout << "============================================\n";
    std::cout << "Gerro Learning Engine Benchmark\n";
    std::cout << "Compiler: " << __VERSION__ << "\n";
    std::cout << "Standard: C++17\n";
    std::cout << "============================================\n\n";

    const std::size_t sizes[] = {1000, 10000, 100000};

    std::cout << "Mode A - single analyze() over N records:\n";
    for (std::size_t n : sizes) {
        auto records = make_records(n);
        run_mode_a(records); // warm-up
        double us = run_mode_a(records);
        double per = us / static_cast<double>(n);
        std::cout << "  N=" << n << "  total=" << us << " us  per-record=" << per << " us\n";
    }

    std::cout << "\nMode B - incremental recompute after each answer (total):\n";
    std::cout << "  (O(N^2); 100k skipped to keep the demo fast)\n";
    const std::size_t sizesB[] = {1000, 10000};
    for (std::size_t n : sizesB) {
        auto records = make_records(n);
        run_mode_b(records); // warm-up
        double us = run_mode_b(records);
        std::cout << "  N=" << n << "  total=" << us << " us\n";
    }

    return 0;
}
