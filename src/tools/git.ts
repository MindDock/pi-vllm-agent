import { z } from "zod";
import { AgentTool } from "../types.js";
import { execSync } from "child_process";
import { existsSync } from "fs";
import { resolve } from "path";

const runGit = (args: string, cwd?: string): string => {
  try {
    const result = execSync(`git ${args}`, {
      cwd: cwd || process.cwd(),
      encoding: "utf-8",
      maxBuffer: 10 * 1024 * 1024
    });
    return result.trim();
  } catch (err: any) {
    return `Git 错误: ${err.stderr || err.message}`;
  }
};

export const gitStatusTool: AgentTool = {
  name: "git_status",
  description: "查看 Git 仓库状态",
  params: z.object({
    cwd: z.string().optional().describe("仓库目录")
  }),
  run: async ({ cwd }) => {
    const workDir = cwd || process.cwd();
    if (!existsSync(resolve(workDir, ".git"))) {
      return `错误: ${workDir} 不是 Git 仓库`;
    }
    return runGit("status -sb", workDir);
  }
};

export const gitLogTool: AgentTool = {
  name: "git_log",
  description: "查看 Git 提交历史",
  params: z.object({
    count: z.number().optional().describe("显示条数"),
    format: z.string().optional().describe("格式字符串"),
    file: z.string().optional().describe("指定文件"),
    cwd: z.string().optional().describe("仓库目录")
  }),
  run: async ({ count, format, file, cwd }) => {
    let cmd = "log";
    if (format) {
      cmd += ` --format="${format}"`;
    } else {
      cmd += ' --format="%h %s (%cr) <%an>"';
    }
    if (count) cmd += ` -${count}`;
    if (file) cmd += ` -- ${file}`;
    return runGit(cmd, cwd);
  }
};

export const gitDiffTool: AgentTool = {
  name: "git_diff",
  description: "查看 Git 差异",
  params: z.object({
    staged: z.boolean().optional().describe("是否查看暂存区差异"),
    file: z.string().optional().describe("指定文件"),
    cwd: z.string().optional().describe("仓库目录")
  }),
  run: async ({ staged, file, cwd }) => {
    let cmd = "diff";
    if (staged) cmd += " --staged";
    if (file) cmd += ` ${file}`;
    const result = runGit(cmd, cwd);
    if (!result) return "没有差异";
    return result;
  }
};

export const gitAddTool: AgentTool = {
  name: "git_add",
  description: "添加文件到暂存区",
  params: z.object({
    files: z.string().describe("文件路径（支持通配符，用逗号分隔多个）"),
    cwd: z.string().optional().describe("仓库目录")
  }),
  run: async ({ files, cwd }) => {
    const fileList = files.split(",").map((f: string) => f.trim()).join(" ");
    return runGit(`add ${fileList}`, cwd);
  }
};

export const gitCommitTool: AgentTool = {
  name: "git_commit",
  description: "提交暂存区更改",
  params: z.object({
    message: z.string().describe("提交信息"),
    amend: z.boolean().optional().describe("修改上次提交"),
    cwd: z.string().optional().describe("仓库目录")
  }),
  run: async ({ message, amend, cwd }) => {
    let cmd = "commit";
    if (amend) {
      cmd += " --amend --no-edit";
    } else {
      cmd += ` -m "${message}"`;
    }
    return runGit(cmd, cwd);
  }
};

export const gitBranchTool: AgentTool = {
  name: "git_branch",
  description: "管理 Git 分支",
  params: z.object({
    action: z.enum(["list", "create", "delete", "switch"]).describe("操作类型"),
    name: z.string().optional().describe("分支名称"),
    cwd: z.string().optional().describe("仓库目录")
  }),
  run: async ({ action, name, cwd }) => {
    switch (action) {
      case "list":
        return runGit("branch -a", cwd);
      case "create":
        if (!name) return "错误: 创建分支需要指定名称";
        return runGit(`checkout -b ${name}`, cwd);
      case "delete":
        if (!name) return "错误: 删除分支需要指定名称";
        return runGit(`branch -d ${name}`, cwd);
      case "switch":
        if (!name) return "错误: 切换分支需要指定名称";
        return runGit(`checkout ${name}`, cwd);
      default:
        return "未知操作";
    }
  }
};

export const gitStashTool: AgentTool = {
  name: "git_stash",
  description: "Git 暂存操作",
  params: z.object({
    action: z.enum(["save", "pop", "list", "drop"]).describe("操作类型"),
    message: z.string().optional().describe("暂存信息（仅 save）"),
    cwd: z.string().optional().describe("仓库目录")
  }),
  run: async ({ action, message, cwd }) => {
    switch (action) {
      case "save":
        return runGit(`stash push -m "${message || "WIP"}"`, cwd);
      case "pop":
        return runGit("stash pop", cwd);
      case "list":
        return runGit("stash list", cwd);
      case "drop":
        return runGit("stash drop", cwd);
      default:
        return "未知操作";
    }
  }
};

export const gitShowTool: AgentTool = {
  name: "git_show",
  description: "查看 Git 提交详情",
  params: z.object({
    commit: z.string().describe("提交哈希或引用"),
    stat: z.boolean().optional().describe("只显示统计信息"),
    cwd: z.string().optional().describe("仓库目录")
  }),
  run: async ({ commit, stat, cwd }) => {
    let cmd = `show ${commit}`;
    if (stat) cmd += " --stat";
    return runGit(cmd, cwd);
  }
};
