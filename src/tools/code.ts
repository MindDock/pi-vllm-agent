import { z } from "zod";
import { AgentTool } from "../types.js";
import { readFileSync, existsSync, readdirSync, statSync } from "fs";
import { resolve, join, relative } from "path";

export const codeReviewTool: AgentTool = {
  name: "code_review",
  description: "审查代码文件，检查常见问题",
  params: z.object({
    path: z.string().describe("代码文件或目录路径"),
    rules: z.string().optional().describe("检查规则，如 'console,debugger,length'")
  }),
  run: async ({ path, rules }) => {
    try {
      const fullPath = resolve(path);
      if (!existsSync(fullPath)) return `错误: 路径不存在 ${path}`;
      
      const checkRules = rules ? rules.split(",") : ["console", "debugger", "length", "todo"];
      const issues: string[] = [];
      
      const reviewFile = (filePath: string) => {
        const content = readFileSync(filePath, "utf-8");
        const lines = content.split("\n");
        const relativePath = relative(process.cwd(), filePath);
        
        lines.forEach((line, idx) => {
          if (checkRules.includes("console") && /console\.(log|warn|error|info)\s*\(/.test(line) && !line.includes("//")) {
            issues.push(`${relativePath}:${idx + 1} ⚠️ 发现 console 语句: ${line.trim().substring(0, 60)}`);
          }
          if (checkRules.includes("debugger") && line.includes("debugger;")) {
            issues.push(`${relativePath}:${idx + 1} ⚠️ 发现 debugger 语句`);
          }
          if (checkRules.includes("length") && line.length > 120) {
            issues.push(`${relativePath}:${idx + 1} 📏 行长度 ${line.length} 字符（建议 ≤120）`);
          }
          if (checkRules.includes("todo") && /(TODO|FIXME|XXX|HACK)/i.test(line)) {
            const match = line.match(/(TODO|FIXME|XXX|HACK)/i)?.[0];
            issues.push(`${relativePath}:${idx + 1} 📝 发现 ${match}: ${line.trim().substring(0, 60)}`);
          }
          if (checkRules.includes("any") && /:\s*any\b/.test(line)) {
            issues.push(`${relativePath}:${idx + 1} 🏷️ 发现 any 类型`);
          }
        });
      };
      
      const stat = statSync(fullPath);
      if (stat.isDirectory()) {
        const files = readdirSync(fullPath, { recursive: true }) as string[];
        files
          .filter(f => /\.(ts|tsx|js|jsx|py|java|go|rs)$/.test(f as string))
          .forEach(f => reviewFile(join(fullPath, f as string)));
      } else {
        reviewFile(fullPath);
      }
      
      if (issues.length === 0) return `✅ 代码审查通过：${path} 未发现问题`;
      return `🔍 代码审查结果 (${issues.length} 个问题):\n\n${issues.join("\n")}`;
    } catch (err) {
      return `错误: ${err}`;
    }
  }
};

export const analyzeProjectTool: AgentTool = {
  name: "analyze_project",
  description: "分析项目结构和依赖",
  params: z.object({
    path: z.string().describe("项目路径"),
    detail: z.enum(["basic", "full"]).optional().describe("分析详细程度")
  }),
  run: async ({ path, detail }) => {
    try {
      const fullPath = resolve(path);
      if (!existsSync(fullPath)) return `错误: 路径不存在 ${path}`;
      
      const analysis: string[] = [];
      analysis.push(`📁 项目: ${path}\n`);
      
      // 检测项目类型
      readdirSync(fullPath);
      const isNode = existsSync(join(fullPath, "package.json"));
      const isPython = existsSync(join(fullPath, "requirements.txt")) || existsSync(join(fullPath, "pyproject.toml"));
      const isRust = existsSync(join(fullPath, "Cargo.toml"));
      const isGo = existsSync(join(fullPath, "go.mod"));
      
      analysis.push(`🔧 项目类型:`);
      if (isNode) analysis.push(`  • Node.js 项目`);
      if (isPython) analysis.push(`  • Python 项目`);
      if (isRust) analysis.push(`  • Rust 项目`);
      if (isGo) analysis.push(`  • Go 项目`);
      
      // 统计代码文件
      const stats = { ts: 0, js: 0, tsx: 0, jsx: 0, py: 0, total: 0 };
      const countFiles = (dir: string) => {
        const items = readdirSync(dir);
        for (const item of items) {
          if (item.startsWith(".") || item === "node_modules") continue;
          const itemPath = join(dir, item);
          const stat = statSync(itemPath);
          if (stat.isDirectory()) {
            countFiles(itemPath);
          } else {
            if (item.endsWith(".ts")) stats.ts++;
            if (item.endsWith(".js")) stats.js++;
            if (item.endsWith(".tsx")) stats.tsx++;
            if (item.endsWith(".jsx")) stats.jsx++;
            if (item.endsWith(".py")) stats.py++;
            if (/\.(ts|tsx|js|jsx|py)$/.test(item)) stats.total++;
          }
        }
      };
      countFiles(fullPath);
      
      analysis.push(`\n📊 代码统计:`);
      analysis.push(`  • TypeScript (.ts): ${stats.ts} 文件`);
      analysis.push(`  • TSX (.tsx): ${stats.tsx} 文件`);
      analysis.push(`  • JavaScript (.js): ${stats.js} 文件`);
      analysis.push(`  • JSX (.jsx): ${stats.jsx} 文件`);
      analysis.push(`  • Python (.py): ${stats.py} 文件`);
      analysis.push(`  • 总计: ${stats.total} 代码文件`);
      
      // 读取 package.json
      if (isNode) {
        const pkg = JSON.parse(readFileSync(join(fullPath, "package.json"), "utf-8"));
        analysis.push(`\n📦 依赖:`);
        const deps = Object.keys(pkg.dependencies || {});
        const devDeps = Object.keys(pkg.devDependencies || {});
        analysis.push(`  • 生产依赖: ${deps.length} 个`);
        if (detail === "full" && deps.length > 0) {
          analysis.push(`    ${deps.slice(0, 10).join(", ")}${deps.length > 10 ? "..." : ""}`);
        }
        analysis.push(`  • 开发依赖: ${devDeps.length} 个`);
        if (detail === "full" && devDeps.length > 0) {
          analysis.push(`    ${devDeps.slice(0, 10).join(", ")}${devDeps.length > 10 ? "..." : ""}`);
        }
      }
      
      return analysis.join("\n");
    } catch (err) {
      return `错误: ${err}`;
    }
  }
};

export const countLinesTool: AgentTool = {
  name: "count_lines",
  description: "统计代码行数",
  params: z.object({
    path: z.string().describe("文件或目录路径"),
    pattern: z.string().optional().describe("文件模式，如 '*.ts'")
  }),
  run: async ({ path, pattern }) => {
    try {
      const fullPath = resolve(path);
      let cmd = `find ${fullPath} -type f`;
      if (pattern) {
        cmd += ` -name "${pattern}"`;
      }
      cmd += " | xargs wc -l | tail -1";
      
      const { execSync } = await import("child_process");
      const result = execSync(cmd, { encoding: "utf-8" });
      const total = result.trim().split(/\s+/)[0];
      return `📊 ${path} ${pattern || "所有文件"}: ${total} 行`;
    } catch (err) {
      return `错误: ${err}`;
    }
  }
};
