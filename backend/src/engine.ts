import { spawn } from 'child_process';
import path from 'path';

// 输入类型定义（与 C++ CLI 的 stdin JSON 对齐）
export interface ReviewRecordInput {
  correct: boolean;
  response_time_ms: number;
  attempted_at: string; // ISO 8601 字符串
}

export interface EngineInput {
  topic_id: string;
  history: ReviewRecordInput[];
}

// 输出类型定义（与 C++ CLI 的 stdout JSON 对齐）
export interface EngineOutput {
  status: 'ok' | 'error';
  mastery_score: number | null;
  difficulty: number | null;
  consecutive_correct: number;
  recommendation: string;
  next_review_at: string | null;
  error: string | null;
}

// 默认 CLI 路径：优先读环境变量，其次找相对路径
const DEFAULT_ENGINE_PATH =
  process.env.ENGINE_BIN_PATH ||
  path.resolve(__dirname, '../../cpp-engine/build/learning_cli');

/**
 * 调用 C++ CLI 引擎计算学习状态
 * @param input 包含 topic_id 和历史答题记录 history
 * @param enginePath 可选，自定义可执行文件路径
 */
export function callLearningEngine(
  input: EngineInput,
  enginePath: string = DEFAULT_ENGINE_PATH
): Promise<EngineOutput> {
  return new Promise((resolve, reject) => {
    // 1. 启动子进程
    const child = spawn(enginePath, [], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdoutData = '';
    let stderrData = '';

    // 2. 收集 stdout 输出
    child.stdout.on('data', (chunk) => {
      stdoutData += chunk.toString();
    });

    // 3. 收集 stderr（如果有报错）
    child.stderr.on('data', (chunk) => {
      stderrData += chunk.toString();
    });

    // 4. 超时安全保护（防止 C++ 卡死导致 Node 挂起）
    const timeout = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Engine process timed out (3000ms)'));
    }, 3000);

    // 5. 进程退出处理
    child.on('close', (code) => {
      clearTimeout(timeout);

      if (code !== 0 && !stdoutData) {
        return reject(
          new Error(
            `Engine exited with code ${code}. Stderr: ${stderrData || 'unknown error'}`
          )
        );
      }

      try {
        const result: EngineOutput = JSON.parse(stdoutData.trim());
        if (result.status === 'error') {
          return reject(new Error(`Engine error: ${result.error}`));
        }
        resolve(result);
      } catch (err: any) {
        reject(
          new Error(
            `Failed to parse engine output: "${stdoutData}". Details: ${err.message}`
          )
        );
      }
    });

    // 6. 进程出错（如文件路径不存在、无执行权限等）
    child.on('error', (err) => {
      clearTimeout(timeout);
      reject(new Error(`Failed to spawn engine binary at ${enginePath}: ${err.message}`));
    });

    // 7. 将输入 JSON 写入 stdin 并关闭输入流
    child.stdin.write(JSON.stringify(input));
    child.stdin.end();
  });
}