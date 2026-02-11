import { z } from "zod";
import { AgentTool } from "../types.js";
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, appendFileSync } from "fs";
import { join, resolve, dirname } from "path";

export const readFileTool: AgentTool = {
  name: "read_file",
  description: "读取文件内容，支持指定行范围",
  params: z.object({
    path: z.string().describe("文件路径"),
    offset: z.number().optional().describe("起始行号（从1开始）"),
    limit: z.number().optional().describe("读取行数")
  }),
  run: async ({ path, offset, limit }) => {
    try {
      const fullPath = resolve(path);
      if (!existsSync(fullPath)) return `错误: 文件不存在 ${path}`;
      
      let content = readFileSync(fullPath, "utf-8");
      const lines = content.split("\n");
      
      if (offset) {
        const start = Math.max(0, offset - 1);
        const end = limit ? start + limit : lines.length;
        content = lines.slice(start, end).join("\n");
        return `文件: ${path} (行 ${offset}-${end}/${lines.length})\n\n${content}`;
      }
      
      return `文件: ${path} (${lines.length} 行)\n\n${content}`;
    } catch (err) {
      return `错误: ${err}`;
    }
  }
};

export const writeFileTool: AgentTool = {
  name: "write_file",
  description: "写入或覆盖文件内容",
  params: z.object({
    path: z.string().describe("文件路径"),
    content: z.string().describe("文件内容"),
    createDirs: z.boolean().optional().describe("是否自动创建父目录")
  }),
  run: async ({ path, content, createDirs }) => {
    try {
      const fullPath = resolve(path);
      if (createDirs !== false) {
        const dir = dirname(fullPath);
        if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
      }
      writeFileSync(fullPath, content);
      const lines = content.split("\n").length;
      return `✅ 已写入 ${path} (${lines} 行)`;
    } catch (err) {
      return `错误: ${err}`;
    }
  }
};

export const appendFileTool: AgentTool = {
  name: "append_file",
  description: "追加内容到文件末尾",
  params: z.object({
    path: z.string().describe("文件路径"),
    content: z.string().describe("要追加的内容")
  }),
  run: async ({ path, content }) => {
    try {
      const fullPath = resolve(path);
      appendFileSync(fullPath, content);
      return `✅ 已追加到 ${path}`;
    } catch (err) {
      return `错误: ${err}`;
    }
  }
};

export const listDirTool: AgentTool = {
  name: "list_dir",
  description: "列出目录内容",
  params: z.object({
    path: z.string().describe("目录路径"),
    recursive: z.boolean().optional().describe("是否递归列出"),
    showHidden: z.boolean().optional().describe("是否显示隐藏文件")
  }),
  run: async ({ path, recursive, showHidden }) => {
    try {
      const fullPath = resolve(path);
      if (!existsSync(fullPath)) return `错误: 目录不存在 ${path}`;
      
      const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes}B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}K`;
        return `${(bytes / 1024 / 1024).toFixed(1)}M`;
      };
      
      if (recursive) {
        const results: string[] = [];
        const walk = (dir: string, prefix: string) => {
          const items = readdirSync(dir);
          for (const item of items) {
            if (!showHidden && item.startsWith(".")) continue;
            const itemPath = join(dir, item);
            const stat = statSync(itemPath);
            const isDir = stat.isDirectory();
            const size = isDir ? "" : ` (${formatSize(stat.size)})`;
            results.push(`${prefix}${isDir ? "📁" : "📄"} ${item}${size}`);
            if (isDir) walk(itemPath, prefix + "  ");
          }
        };
        walk(fullPath, "");
        return `目录: ${path}\n\n${results.join("\n")}`;
      }
      
      const items = readdirSync(fullPath);
      const formatted = items
        .filter(item => showHidden || !item.startsWith("."))
        .map(item => {
          const itemPath = join(fullPath, item);
          const stat = statSync(itemPath);
          const isDir = stat.isDirectory();
          const size = isDir ? "" : ` (${formatSize(stat.size)})`;
          return isDir ? `📁 ${item}/${size}` : `📄 ${item}${size}`;
        });
      return `目录: ${path} (${formatted.length} 项)\n\n${formatted.join("\n")}`;
    } catch (err) {
      return `错误: ${err}`;
    }
  }
};

export const deleteFileTool: AgentTool = {
  name: "delete_file",
  description: "删除文件或空目录",
  params: z.object({
    path: z.string().describe("文件或目录路径"),
    recursive: z.boolean().optional().describe("递归删除目录及其内容")
  }),
  run: async ({ path, recursive }) => {
    try {
      const fullPath = resolve(path);
      if (!existsSync(fullPath)) return `错误: 路径不存在 ${path}`;
      
      const stat = statSync(fullPath);
      if (stat.isDirectory()) {
        if (recursive) {
          const { rmSync } = await import("fs");
          rmSync(fullPath, { recursive: true });
          return `✅ 已递归删除目录 ${path}`;
        } else {
          return `错误: ${path} 是目录，如需删除请设置 recursive: true`;
        }
      }
      
      const { unlinkSync } = await import("fs");
      unlinkSync(fullPath);
      return `✅ 已删除文件 ${path}`;
    } catch (err) {
      return `错误: ${err}`;
    }
  }
};

export const moveFileTool: AgentTool = {
  name: "move_file",
  description: "移动或重命名文件",
  params: z.object({
    source: z.string().describe("源文件路径"),
    destination: z.string().describe("目标路径")
  }),
  run: async ({ source, destination }) => {
    try {
      const { renameSync } = await import("fs");
      const srcPath = resolve(source);
      const destPath = resolve(destination);
      renameSync(srcPath, destPath);
      return `✅ 已移动 ${source} -> ${destination}`;
    } catch (err) {
      return `错误: ${err}`;
    }
  }
};
