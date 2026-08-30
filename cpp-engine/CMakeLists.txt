# ============================================================
# CMake 最低版本要求
# ============================================================
# 指定使用 CMake 3.20 或更高版本。3.20 支持更现代的语法和特性。
# 如果系统 CMake 版本低于此值，会报错提示升级。
# ============================================================
cmake_minimum_required(VERSION 3.20)

# ============================================================
# 项目定义
# ============================================================
# project(项目名 VERSION 版本号 LANGUAGES 使用的语言)
# - gerro_cpp_engine : 项目名称
# - VERSION 0.1.0   : 项目版本号（会生成 PROJECT_VERSION 变量）
# - LANGUAGES CXX   : 只使用 C++ 语言（不检查 C 编译器）
# ============================================================
project(gerro_cpp_engine VERSION 0.1.0 LANGUAGES CXX)

# ============================================================
# C++ 标准配置
# ============================================================
# 设置使用 C++17 标准编译所有源文件
set(CMAKE_CXX_STANDARD 17)

# 强制要求 C++17（如果编译器不支持，配置阶段就会报错）
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# 禁用编译器特有扩展（如 GCC 的 gnu++17）
# 确保代码在不同编译器（GCC/Clang/MSVC）下行为一致
set(CMAKE_CXX_EXTENSIONS OFF)

# ============================================================
# 创建静态库
# ============================================================
# add_library(库名 类型 源文件列表)
# - 库名：gerro_learning
# - STATIC：生成静态库（Linux 下为 libgerro_learning.a）
# - 源文件：只包含 src/LearningEngine.cpp
# 
# 注意：头文件（.hpp）不需要在这里列出，它们通过 target_include_directories 管理
# ============================================================
add_library(gerro_learning STATIC
    src/LearningEngine.cpp
)

# ============================================================
# 设置头文件搜索路径（让库能找到自己的头文件）
# ============================================================
# target_include_directories(目标名 作用域 目录)
# - 目标：gerro_learning（刚刚创建的库）
# - PUBLIC：这个目录不仅对库本身可见，对链接它的其他目标也可见
# - include：头文件所在目录（相当于 -Iinclude 编译选项）
# 
# 设为 PUBLIC 后，demo 链接 gerro_learning 时，
# 自动获得 -Iinclude 路径，无需重复设置
# ============================================================
target_include_directories(gerro_learning PUBLIC include)

# ============================================================
# 创建可执行文件（演示程序）
# ============================================================
# add_executable(可执行文件名 源文件列表)
# - demo：生成的可执行文件名（Linux 下为 demo）
# - 源文件：只包含 examples/demo.cpp
# ============================================================
add_executable(demo examples/demo.cpp)

# ============================================================
# 链接库到可执行文件
# ============================================================
# target_link_libraries(目标名 作用域 要链接的库)
# - 目标：demo（可执行文件）
# - PRIVATE：链接仅对 demo 本身有效（不传递给其他依赖 demo 的目标）
# - gerro_learning：要链接的库名称（CMake 会自动找到 libgerro_learning.a）
# 
# 让 demo 能调用引擎函数
# 如果没有这行，链接阶段会报错：
# undefined reference to `gerro::learning::LearningEngine::analyze(...)`
# ============================================================
target_link_libraries(demo PRIVATE gerro_learning)

# ============================================================
# 启用测试支持
# ============================================================
# 启用 CMake 的测试框架（ctest）
# 虽然目前没有测试文件，但第 2 周添加 GoogleTest 时会用到
# 执行测试命令：ctest 或 make test
# ============================================================
enable_testing()

# ============ 接入 GoogleTest ============
include(FetchContent)
FetchContent_Declare(
  googletest
  URL https://github.com/google/googletest/archive/refs/tags/v1.14.0.zip
)
FetchContent_MakeAvailable(googletest)

# 测试可执行文件
add_executable(engine_tests tests/engine_test.cpp)
target_link_libraries(engine_tests PRIVATE gerro_learning GTest::gtest_main)

# 注册到 ctest
add_test(NAME engine_tests COMMAND engine_tests)

# ============ 接入 nlohmann/json ============
FetchContent_Declare(
    json
    URL https://github.com/nlohmann/json/releases/download/v3.11.3/json.tar.xz
)
FetchContent_MakeAvailable(json)

# ============ 创建 CLI 适配器程序 ============
# 专门给 Node.js 调用的子进程入口
add_executable(learning_cli adapter/cli_main.cpp)
target_link_libraries(learning_cli PRIVATE gerro_learning nlohmann_json::nlohmann_json)

# ============ Benchmark ============
add_executable(benchmark benchmarks/benchmark.cpp)
target_link_libraries(benchmark PRIVATE gerro_learning)