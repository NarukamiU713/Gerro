# cpp-engine — Gerro 学习状态引擎

C++17 实现的学习状态计算引擎。输入一组答题记录，输出掌握度、难度、连续正确次数、下次复习时间与复习建议。

## 目录结构

```text
cpp-engine/
├── include/gerro/learning/   # 公共头文件（ReviewRecord / LearningState / LearningEngine）
├── src/LearningEngine.cpp    # 引擎实现（EWMA 掌握度 + 间隔调度）
├── adapter/cli_main.cpp      # JSON CLI 适配器（供 Node 后端调用）
├── examples/demo.cpp         # 演示程序
├── tests/engine_test.cpp     # GoogleTest 单元测试（6 用例）
├── benchmarks/benchmark.cpp  # 性能基准（1k/10k/100k）
└── CMakeLists.txt
```

## 引擎规则（v1）

- **掌握度**：EWMA（指数加权移动平均），α=0.3，近期答题权重更高；答对拉向 1.0，答错拉向 0.0；超时（≥30s）按半对处理。
- **难度**：表示下次推荐的题目难度，答对越多越高（推荐更难）。
- **复习间隔**：按连续正确次数 1/2/4/7 天；掌握度 < 0.4 时间隔减半。
- **建议**：`review_now` / `review_soon` / `continue` / `not_enough_data`。

> MVP 采用可解释的简化间隔重复规则，不宣称实现完整 FSRS。

## 构建与测试

```bash
cmake -S . -B build
cmake --build build
ctest --test-dir build        # 6 个用例
./build/demo                  # 演示程序
./build/benchmark             # 性能基准
```

## CLI 适配器（Node 调用）

`learning_cli` 从 stdin 读 JSON，写 stdout JSON：

```bash
echo '{"topic_id":"vocab_food","history":[{"correct":true,"response_time_ms":3000,"attempted_at":"2026-08-20T10:00:00Z"}]}' \
  | ./build/learning_cli
```

## 性能基准结果

环境：AMD Ryzen 7 7735H / g++ 13.3 / WSL2

```text
Mode A（单次批量分析）：
  N=1,000    51.7 µs   每条约 0.052 µs
  N=10,000   534 µs    每条约 0.053 µs
  N=100,000  5,708 µs  每条约 0.057 µs

Mode B（每次答题全量重算，O(N²)）：
  N=1,000    24.4 ms
  N=10,000   2,742 ms
```

结论：批量分析近线性扩展；全量重算随数据量平方增长，真实系统应避免每次答题全库重算。
