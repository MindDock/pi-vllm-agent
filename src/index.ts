#!/usr/bin/env node

import { Command } from "commander";
import chalk from "chalk";
import OpenAI from "openai";
import { createAgent } from "./agent.js";
import { loadConfig, saveConfig } from "./config.js";
import {
  readFileTool, writeFileTool, appendFileTool, listDirTool, deleteFileTool, moveFileTool,
  globTool, searchContentTool, findReplaceTool,
  gitStatusTool, gitLogTool, gitDiffTool, gitAddTool, gitCommitTool, gitBranchTool, gitStashTool, gitShowTool,
  bashTool, npmTool, whichTool,
  codeReviewTool, analyzeProjectTool, countLinesTool
} from "./tools/index.js";

const program = new Command();

const ALL_TOOLS = [
  // Filesystem
  readFileTool, writeFileTool, appendFileTool, listDirTool, deleteFileTool, moveFileTool,
  // Search
  globTool, searchContentTool, findReplaceTool,
  // Git
  gitStatusTool, gitLogTool, gitDiffTool, gitAddTool, gitCommitTool, gitBranchTool, gitStashTool, gitShowTool,
  // Bash
  bashTool, npmTool, whichTool,
  // Code
  codeReviewTool, analyzeProjectTool, countLinesTool
];

program
  .name("pi-vllm-agent")
  .description("🚀 vLLM Agent - 连接远程 GPU 的智能编码助手")
  .version("1.0.0");

program
  .command("config")
  .description("配置远程 vLLM 连接")
  .option("--url <url>", "vLLM API 地址")
  .option("--key <key>", "API Key")
  .option("--model <model>", "模型名称")
  .option("--workdir <dir>", "默认工作目录")
  .action(async (options) => {
    const config = loadConfig();
    
    if (options.url) config.baseUrl = options.url;
    if (options.key) config.apiKey = options.key;
    if (options.model) config.model = options.model;
    if (options.workdir) config.defaultWorkDir = options.workdir;
    
    saveConfig(config);
    console.log(chalk.green("✅ 配置已保存"));
    console.log(chalk.gray(`  API: ${config.baseUrl}`));
    console.log(chalk.gray(`  Model: ${config.model}`));
    console.log(chalk.gray(`  WorkDir: ${config.defaultWorkDir}`));
  });

program
  .command("chat")
  .alias("i")
  .description("启动交互式聊天")
  .option("-p, --prompt <prompt>", "初始提示")
  .option("--no-tools", "禁用工具调用")
  .action(async (options) => {
    const config = loadConfig();
    
    console.log(chalk.blue("🚀 启动 vLLM Agent"));
    console.log(chalk.gray(`   API: ${config.baseUrl}`));
    console.log(chalk.gray(`   Model: ${config.model}`));
    console.log(chalk.gray(`   WorkDir: ${config.defaultWorkDir}\n`));
    
    console.log(chalk.cyan("可用命令:"));
    console.log(chalk.gray("  /exit, /quit - 退出"));
    console.log(chalk.gray("  /clear       - 清除上下文"));
    console.log(chalk.gray("  /tools       - 列出可用工具"));
    console.log(chalk.gray("  /config      - 显示当前配置\n"));
    
    const client = new OpenAI({
      baseURL: config.baseUrl,
      apiKey: config.apiKey,
      dangerouslyAllowBrowser: true
    });
    
    const agent = createAgent(client, {
      name: "vllm-agent",
      description: "远程 vLLM 智能编码助手",
      model: config.model,
      tools: options.noTools ? [] : ALL_TOOLS,
      systemPrompt: `你是一个运行在远程 GPU 上的智能编码助手。

你可以使用以下工具帮助用户完成各种任务：

📁 文件操作:
- read_file: 读取文件内容
- write_file: 写入文件
- append_file: 追加内容
- list_dir: 列出目录
- delete_file: 删除文件
- move_file: 移动/重命名文件

🔍 搜索:
- glob: 文件搜索（glob 模式）
- search: 内容搜索（grep）
- find_replace: 查找替换

📦 Git 操作:
- git_status: 查看状态
- git_log: 提交历史
- git_diff: 查看差异
- git_add: 添加文件
- git_commit: 提交更改
- git_branch: 分支管理
- git_stash: 暂存操作
- git_show: 查看提交

⚡ 命令执行:
- bash: 执行 shell 命令
- npm: 执行 npm 命令
- which: 查找命令路径

🔬 代码分析:
- code_review: 代码审查
- analyze_project: 项目分析
- count_lines: 统计行数

当前工作目录: ${config.defaultWorkDir}
请用中文回复，保持专业且友好的语气。`
    });
    
    if (options.prompt) {
      console.log(chalk.yellow("User: ") + options.prompt);
      await agent.run(options.prompt);
    }
    
    const readline = await import("readline");
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    const ask = () => {
      rl.question(chalk.yellow("\nYou: "), async (input) => {
        const cmd = input.trim();
        
        if (cmd === "/exit" || cmd === "/quit") {
          console.log(chalk.blue("👋 再见!"));
          rl.close();
          return;
        }
        
        if (cmd === "/clear") {
          agent.clearContext();
          console.log(chalk.gray("(上下文已清除)"));
          ask();
          return;
        }
        
        if (cmd === "/tools") {
          console.log(chalk.cyan("\n📦 可用工具:"));
          const categories: Record<string, string[]> = {
            "📁 文件": [],
            "🔍 搜索": [],
            "📦 Git": [],
            "⚡ 命令": [],
            "🔬 代码": []
          };
          
          agent.availableTools.forEach(t => {
            const name = t.name;
            if (name.startsWith("git_")) categories["📦 Git"].push(name);
            else if (["read_file", "write_file", "append_file", "list_dir", "delete_file", "move_file"].includes(name)) categories["📁 文件"].push(name);
            else if (["glob", "search", "find_replace"].includes(name)) categories["🔍 搜索"].push(name);
            else if (["bash", "npm", "which"].includes(name)) categories["⚡ 命令"].push(name);
            else categories["🔬 代码"].push(name);
          });
          
          Object.entries(categories).forEach(([cat, tools]) => {
            if (tools.length > 0) {
              console.log(chalk.gray(`  ${cat}:`));
              tools.forEach(t => console.log(chalk.gray(`    • ${t}`)));
            }
          });
          ask();
          return;
        }
        
        if (cmd === "/config") {
          const cfg = loadConfig();
          console.log(chalk.cyan("\n⚙️ 当前配置:"));
          console.log(chalk.gray(`  API: ${cfg.baseUrl}`));
          console.log(chalk.gray(`  Model: ${cfg.model}`));
          console.log(chalk.gray(`  WorkDir: ${cfg.defaultWorkDir}`));
          console.log(chalk.gray(`  MaxTokens: ${cfg.maxTokens}`));
          console.log(chalk.gray(`  Temperature: ${cfg.temperature}`));
          ask();
          return;
        }
        
        console.log(chalk.blue("\nAgent: "));
        await agent.run(cmd, {
          onMessage: (msg) => {
            process.stdout.write(msg);
          }
        });
        
        ask();
      });
    };
    
    ask();
  });

program
  .command("run <prompt>")
  .description("执行单次任务")
  .option("--json", "输出 JSON 格式")
  .option("--no-tools", "禁用工具调用")
  .action(async (prompt, options) => {
    const config = loadConfig();
    
    const client = new OpenAI({
      baseURL: config.baseUrl,
      apiKey: config.apiKey,
      dangerouslyAllowBrowser: true
    });
    
    const agent = createAgent(client, {
      name: "vllm-agent",
      model: config.model,
      tools: options.noTools ? [] : ALL_TOOLS,
      systemPrompt: `你是远程 GPU 上的智能编码助手。工作目录: ${config.defaultWorkDir}`
    });
    
    if (options.json) {
      const events: any[] = [];
      await agent.run(prompt, {
        onMessage: (msg) => events.push({ type: "message", content: msg }),
        onToolCall: (tool) => events.push({ type: "tool", name: tool.name, params: tool.params }),
        onToolResult: (result) => events.push({ type: "result", content: result })
      });
      console.log(JSON.stringify(events, null, 2));
    } else {
      await agent.run(prompt, {
        onMessage: (msg) => process.stdout.write(msg)
      });
      console.log();
    }
  });

program
  .command("test")
  .description("测试 vLLM 连接")
  .action(async () => {
    const config = loadConfig();
    console.log(chalk.blue("🔌 测试 vLLM 连接..."));
    console.log(chalk.gray(`URL: ${config.baseUrl}`));
    console.log(chalk.gray(`Model: ${config.model}\n`));
    
    try {
      const client = new OpenAI({
        baseURL: config.baseUrl,
        apiKey: config.apiKey,
        dangerouslyAllowBrowser: true
      });
      
      const startTime = Date.now();
      const response = await client.chat.completions.create({
        model: config.model,
        messages: [{ role: "user", content: "Hello! 请回复 'vLLM 连接正常'" }],
        max_tokens: 50
      });
      const latency = Date.now() - startTime;
      
      console.log(chalk.green("✅ 连接成功!"));
      console.log(chalk.gray(`延迟: ${latency}ms`));
      console.log(chalk.cyan("响应:"), response.choices[0].message.content);
    } catch (err: any) {
      console.log(chalk.red("❌ 连接失败"));
      console.log(chalk.gray(err.message));
      if (err.cause) {
        console.log(chalk.gray(`原因: ${err.cause.message}`));
      }
    }
  });

program
  .command("models")
  .description("列出可用模型（需要 vLLM 支持）")
  .action(async () => {
    const config = loadConfig();
    console.log(chalk.blue("📋 获取模型列表...\n"));
    
    try {
      const client = new OpenAI({
        baseURL: config.baseUrl,
        apiKey: config.apiKey,
        dangerouslyAllowBrowser: true
      });
      
      const models = await client.models.list();
      console.log(chalk.green(`找到 ${models.data.length} 个模型:\n`));
      models.data.forEach((m: any) => {
        console.log(chalk.cyan(`  • ${m.id}`));
        if (m.owned_by) console.log(chalk.gray(`    来源: ${m.owned_by}`));
      });
    } catch (err: any) {
      console.log(chalk.red("❌ 获取失败"));
      console.log(chalk.gray(err.message));
    }
  });

program.parse();
