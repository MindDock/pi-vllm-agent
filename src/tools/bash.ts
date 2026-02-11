import { z } from "zod";
import { AgentTool } from "../types.js";
import { execSync, spawn } from "child_process";

export const bashTool: AgentTool = {
  name: "bash",
  description: "执行 shell 命令",
  params: z.object({
    command: z.string().describe("要执行的命令"),
    cwd: z.string().optional().describe("工作目录"),
    timeout: z.number().optional().describe("超时时间（毫秒，默认 30 秒）"),
    captureOutput: z.boolean().optional().describe("是否捕获输出（默认 true）")
  }),
  run: async ({ command, cwd, timeout, captureOutput }) => {
    try {
      if (captureOutput === false) {
        // 后台执行
        const child = spawn(command, [], {
          cwd: cwd || process.cwd(),
          shell: true,
          detached: true,
          stdio: "ignore"
        });
        child.unref();
        return `命令已在后台启动: ${command}`;
      }
      
      const result = execSync(command, {
        cwd: cwd || process.cwd(),
        encoding: "utf-8",
        timeout: timeout || 30000,
        maxBuffer: 10 * 1024 * 1024
      });
      
      const output = result || "(无输出)";
      if (output.length > 5000) {
        return `命令: ${command}\n\n输出 (截断):\n${output.substring(0, 5000)}\n... (共 ${output.length} 字符)`;
      }
      return `命令: ${command}\n\n输出:\n${output}`;
    } catch (err: any) {
      return `错误: ${err.message}\n${err.stderr || ""}`;
    }
  }
};

export const npmTool: AgentTool = {
  name: "npm",
  description: "执行 npm 命令",
  params: z.object({
    command: z.string().describe("npm 命令（如 install, run build, test）"),
    cwd: z.string().optional().describe("工作目录"),
    timeout: z.number().optional().describe("超时时间（毫秒）")
  }),
  run: async ({ command, cwd, timeout }) => {
    try {
      const result = execSync(`npm ${command}`, {
        cwd: cwd || process.cwd(),
        encoding: "utf-8",
        timeout: timeout || 120000,
        maxBuffer: 10 * 1024 * 1024
      });
      return `npm ${command}:\n${result || "✅ 完成"}`;
    } catch (err: any) {
      return `npm 错误: ${err.message}\n${err.stderr || ""}`;
    }
  }
};

export const whichTool: AgentTool = {
  name: "which",
  description: "查找命令路径",
  params: z.object({
    command: z.string().describe("命令名称")
  }),
  run: async ({ command }) => {
    try {
      const result = execSync(`which ${command}`, { encoding: "utf-8" });
      return `${command}: ${result.trim()}`;
    } catch {
      return `未找到命令: ${command}`;
    }
  }
};
