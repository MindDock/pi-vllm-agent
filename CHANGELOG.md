# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-XX-XX

### Added
- Initial release of pi-vllm-agent
- 20+ built-in tools for file operations, Git, search, and code analysis
- Interactive chat mode with context awareness
- One-shot task execution with JSON output support
- Configuration management via CLI and config file
- Support for any OpenAI-compatible vLLM API
- Built-in code review and project analysis capabilities
- Full TypeScript support with type definitions

### Tools
- File operations: read_file, write_file, append_file, list_dir, delete_file, move_file
- Search: glob, search, find_replace
- Git: git_status, git_log, git_diff, git_add, git_commit, git_branch, git_stash, git_show
- Commands: bash, npm, which
- Code analysis: code_review, analyze_project, count_lines

[1.0.0]: https://github.com/yourusername/pi-vllm-agent/releases/tag/v1.0.0
