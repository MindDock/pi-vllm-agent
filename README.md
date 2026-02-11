# 🚀 pi-vllm-agent

[![npm version](https://badge.fury.io/js/pi-vllm-agent.svg)](https://www.npmjs.com/package/pi-vllm-agent)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)](https://nodejs.org/)

A powerful **vLLM Agent CLI** that connects to remote GPU servers (like RTX 4090) and performs coding tasks with tool calling capabilities.

**No external dependencies on pi-mono - completely standalone!**

---

## ✨ Features

- 🔌 **Remote vLLM Connection** - Connect to any OpenAI-compatible vLLM API
- 🛠️ **23 Built-in Tools** - File operations, Git commands, code search, project analysis
- 💬 **Interactive Chat** - Context-aware conversations with streaming output
- 🎯 **One-shot Tasks** - Execute single commands with JSON output support
- 📊 **Code Analysis** - Built-in code review, project stats, line counting
- 🚀 **GPU Optimized** - Designed for RTX 4090 and other high-end GPUs
- 📦 **Zero External Agent Dependencies** - Uses OpenAI SDK directly

---

## 📦 Installation

```bash
# Install globally
npm install -g pi-vllm-agent

# Or use npx (no installation)
npx pi-vllm-agent --help
```

**Requirements:**
- Node.js 18+
- Remote vLLM server (OpenAI-compatible API)

---

## 🚀 Quick Start

### 1. Configure Your Remote vLLM Server

```bash
# Interactive configuration
pi-vllm-agent config

# Or set via command line
pi-vllm-agent config \
  --url http://your-4090-server:8001/v1 \
  --model Qwen/Qwen2.5-Coder-14B-Instruct \
  --workdir /path/to/your/project
```

### 2. Test Connection

```bash
pi-vllm-agent test
```

### 3. Start Interactive Chat

```bash
pi-vllm-agent chat

# With initial prompt
pi-vllm-agent chat -p "Analyze this project's structure"
```

### 4. Run One-shot Tasks

```bash
pi-vllm-agent run "Find all TODO comments in src/"

# JSON output for scripting
pi-vllm-agent run "List all TypeScript files" --json
```

---

## 🛠️ Available Tools (23 Total)

### 📁 File Operations (6)
| Tool | Description |
|------|-------------|
| `read_file` | Read file content with line range support |
| `write_file` | Write or overwrite files |
| `append_file` | Append content to files |
| `list_dir` | List directory contents (recursive option) |
| `delete_file` | Delete files or directories |
| `move_file` | Move or rename files |

### 🔍 Search (3)
| Tool | Description |
|------|-------------|
| `glob` | File search with glob patterns |
| `search` | Content search (grep-like) |
| `find_replace` | Find and replace in files |

### 📦 Git Operations (8)
| Tool | Description |
|------|-------------|
| `git_status` | Check repository status |
| `git_log` | View commit history |
| `git_diff` | Show differences |
| `git_add` | Stage files |
| `git_commit` | Commit changes |
| `git_branch` | Branch management |
| `git_stash` | Stash operations |
| `git_show` | View commit details |

### ⚡ Command Execution (3)
| Tool | Description |
|------|-------------|
| `bash` | Execute shell commands |
| `npm` | Run npm commands |
| `which` | Find command paths |

### 🔬 Code Analysis (3)
| Tool | Description |
|------|-------------|
| `code_review` | Review code for issues |
| `analyze_project` | Analyze project structure |
| `count_lines` | Count lines of code |

---

## 💬 Interactive Commands

When in interactive chat mode (`pi-vllm-agent chat`):

| Command | Description |
|---------|-------------|
| `/exit`, `/quit` | Exit the agent |
| `/clear` | Clear conversation context |
| `/tools` | List all available tools |
| `/config` | Show current configuration |

---

## 🔧 Configuration

Configuration is stored in `~/.pi-vllm-agent/config.json`:

```json
{
  "baseUrl": "http://your-server:8001/v1",
  "apiKey": "your-api-key",
  "model": "Qwen/Qwen2.5-Coder-14B-Instruct",
  "defaultWorkDir": "/path/to/project",
  "maxTokens": 4096,
  "temperature": 0.7
}
```

### Environment Variables

```bash
export PI_VLLM_URL="http://your-server:8001/v1"
export PI_VLLM_KEY="your-api-key"
export PI_VLLM_MODEL="Qwen/Qwen2.5-Coder-14B-Instruct"
```

---

## 🎯 Use Cases

### Code Review
```bash
pi-vllm-agent run "Review the src/ directory for console.log statements and long lines"
```

### Project Analysis
```bash
pi-vllm-agent run "Analyze this Node.js project and list all dependencies"
```

### Git Operations
```bash
pi-vllm-agent run "Show me the git diff for the last commit and explain the changes"
```

### File Search & Replace
```bash
pi-vllm-agent run "Find all files containing 'deprecated' and replace with 'legacy'"
```

### Refactoring
```bash
pi-vllm-agent run "Read src/utils.ts and suggest refactoring improvements"
```

---

## 🖥️ Recommended Models for RTX 4090 (24GB)

| Model | VRAM | Best For |
|-------|------|----------|
| Qwen2.5-Coder-14B | ~16GB | Coding tasks, good balance |
| Qwen2.5-Coder-32B | ~22GB | Advanced coding, near full VRAM |
| Llama-3.1-8B | ~8GB | Fast responses, long context |
| Phi-4 (14B) | ~14GB | Strong reasoning |
| CodeLlama-13B | ~13GB | Code completion |

---

## 🏗️ Architecture

```
┌─────────────────┐     HTTP      ┌─────────────────┐
│   Your Machine  │ ◄────────────► │  Remote Server  │
│                 │   OpenAI API   │                 │
│  pi-vllm-agent  │                │  vLLM Server    │
│  - CLI Interface│                │  - RTX 4090     │
│  - Tool Calling │                │  - Model Inference
│  - File System  │                │                 │
└─────────────────┘                └─────────────────┘
```

**Built with:**
- **OpenAI SDK** - API client for vLLM
- **Zod** - Schema validation and type safety
- **Commander** - CLI framework
- **Chalk** - Terminal styling

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [pi-mono](https://github.com/badlogic/pi-mono) by Mario Zechner for inspiration
- [vLLM](https://github.com/vllm-project/vllm) for high-performance inference
- All the amazing open-source models

---

## 📞 Support

- 🐛 [Report Bug](https://github.com/yourusername/pi-vllm-agent/issues)
- 💡 [Request Feature](https://github.com/yourusername/pi-vllm-agent/issues)

---

# 中文文档

## 简介

**pi-vllm-agent** 是一个强大的 vLLM 智能体 CLI，可以连接远程 GPU 服务器（如 RTX 4090），通过工具调用能力完成各种编码任务。

**完全独立，不依赖 pi-mono！**

## 快速开始

```bash
# 安装
npm install -g pi-vllm-agent

# 配置远程 vLLM 服务器
pi-vllm-agent config --url http://your-server:8001/v1

# 测试连接
pi-vllm-agent test

# 启动交互式聊天
pi-vllm-agent chat
```

## 功能特性

- 🔌 **远程 vLLM 连接** - 支持任何 OpenAI 兼容的 vLLM API
- 🛠️ **23 个内置工具** - 文件操作、Git 命令、代码搜索、项目分析
- 💬 **交互式聊天** - 支持上下文的连续对话
- 🎯 **单次任务** - 可直接执行一次性指令
- 📊 **代码分析** - 内置代码审查、项目统计、行数统计
- 📦 **零外部 Agent 依赖** - 直接使用 OpenAI SDK

## 可用工具

### 文件操作 (6个)
- `read_file` - 读取文件
- `write_file` - 写入文件
- `append_file` - 追加内容
- `list_dir` - 列出目录
- `delete_file` - 删除文件
- `move_file` - 移动文件

### 搜索 (3个)
- `glob` - glob 模式文件搜索
- `search` - 内容搜索（类似 grep）
- `find_replace` - 查找替换

### Git 操作 (8个)
- `git_status` - 查看状态
- `git_log` - 提交历史
- `git_diff` - 查看差异
- `git_add` - 添加文件
- `git_commit` - 提交更改
- `git_branch` - 分支管理
- `git_stash` - 暂存操作
- `git_show` - 查看提交详情

### 命令执行 (3个)
- `bash` - 执行 shell 命令
- `npm` - 执行 npm 命令
- `which` - 查找命令路径

### 代码分析 (3个)
- `code_review` - 代码审查
- `analyze_project` - 项目分析
- `count_lines` - 统计行数

## 使用示例

```bash
# 代码审查
pi-vllm-agent run "审查 src/ 目录的代码质量"

# 项目分析
pi-vllm-agent run "分析这个 Node.js 项目的结构和依赖"

# Git 操作
pi-vllm-agent run "显示最近的 git 提交历史"

# 搜索替换
pi-vllm-agent run "将所有 TODO 替换为 FIXME"
```

## 推荐模型（RTX 4090 24GB）

| 模型 | 显存 | 适用场景 |
|------|------|---------|
| Qwen2.5-Coder-14B | ~16GB | 编码任务，平衡选择 |
| Qwen2.5-Coder-32B | ~22GB | 高级编码，接近满载 |
| Llama-3.1-8B | ~8GB | 快速响应，长上下文 |
| Phi-4 (14B) | ~14GB | 推理能力强 |

## 许可证

MIT License
