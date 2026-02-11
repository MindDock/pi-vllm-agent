import { z } from "zod";
import { AgentTool } from "../types.js";
import { execSync } from "child_process";
import { globSync } from "glob";

export const globTool: AgentTool = {
  name: "glob",
  description: "搜索匹配 glob 模式的文件",
  params: z.object({
    pattern: z.string().describe("glob 模式，如 '*.ts' 或 'src/**/*.tsx'"),
    cwd: z.string().optional().describe("搜索目录"),
    ignore: z.string().optional().describe("忽略模式，如 'node_modules/**'")
  }),
  run: async ({ pattern, cwd, ignore }) => {
    try {
      const options: any = { cwd: cwd || process.cwd() };
      if (ignore) options.ignore = ignore.split(",").map((s: string) => s.trim());
      const results = globSync(pattern, options);
      if (results.length === 0) return `未找到匹配 '${pattern}' 的文件`;
      return `找到 ${results.length} 个匹配文件:\n\n${results.join("\n")}`;
    } catch (err) {
      return `错误: ${err}`;
    }
  }
};

export const searchContentTool: AgentTool = {
  name: "search",
  description: "在文件中搜索内容（类似 grep）",
  params: z.object({
    pattern: z.string().describe("搜索内容或正则表达式"),
    path: z.string().optional().describe("搜索路径（文件或目录）"),
    fileType: z.string().optional().describe("文件类型过滤，如 '.ts,.js'"),
    caseSensitive: z.boolean().optional().describe("是否区分大小写"),
    context: z.number().optional().describe("显示匹配行前后多少行")
  }),
  run: async ({ pattern, path, fileType, caseSensitive, context }) => {
    try {
      const searchPath = path || ".";
      let cmd = `grep -r -n ${caseSensitive ? "" : "-i "}"${pattern}" ${searchPath}`;
      
      if (fileType) {
        const exts = fileType.split(",").map((e: string) => e.trim().replace(".", ""));
        cmd += ` --include="*.{${exts.join(",")}}"`;
      }
      
      if (context) {
        cmd += ` -C ${context}`;
      }
      
      cmd += " --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=dist";
      
      const result = execSync(cmd, { 
        encoding: "utf-8", 
        maxBuffer: 10 * 1024 * 1024 
      });
      const lines = result.trim().split("\n").slice(0, 100);
      return `搜索结果 '${pattern}' (${lines.length} 条):\n\n${lines.join("\n")}`;
    } catch (err: any) {
      if (err.status === 1) return `未找到匹配 '${pattern}' 的内容`;
      return `错误: ${err.message}`;
    }
  }
};

export const findReplaceTool: AgentTool = {
  name: "find_replace",
  description: "在文件中查找并替换内容",
  params: z.object({
    path: z.string().describe("文件路径"),
    find: z.string().describe("要查找的内容"),
    replace: z.string().describe("替换为的内容"),
    all: z.boolean().optional().describe("是否替换所有匹配项")
  }),
  run: async ({ path, find, replace, all }) => {
    try {
      const { readFileSync, writeFileSync } = await import("fs");
      const { resolve } = await import("path");
      const fullPath = resolve(path);
      
      let content = readFileSync(fullPath, "utf-8");
      const originalContent = content;
      
      if (all) {
        content = content.split(find).join(replace);
      } else {
        content = content.replace(find, replace);
      }
      
      if (content === originalContent) {
        return `未找到匹配项: ${find}`;
      }
      
      writeFileSync(fullPath, content);
      const count = all 
        ? (originalContent.split(find).length - 1)
        : 1;
      return `✅ 已替换 ${count} 处匹配 (${path})`;
    } catch (err) {
      return `错误: ${err}`;
    }
  }
};
