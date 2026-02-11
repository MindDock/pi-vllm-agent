#!/usr/bin/env node

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import { homedir } from "os";
import { Config } from "./types.js";

const CONFIG_DIR = join(homedir(), ".pi-vllm-agent");
const CONFIG_PATH = join(CONFIG_DIR, "config.json");

const defaultConfig: Config = {
  baseUrl: "http://localhost:8001/v1",
  apiKey: "dummy",
  model: "Qwen/Qwen2.5-Coder-14B-Instruct",
  defaultWorkDir: process.cwd(),
  maxTokens: 4096,
  temperature: 0.7
};

export function loadConfig(): Config {
  if (existsSync(CONFIG_PATH)) {
    try {
      const saved = JSON.parse(readFileSync(CONFIG_PATH, "utf-8"));
      return { ...defaultConfig, ...saved };
    } catch {
      return defaultConfig;
    }
  }
  return defaultConfig;
}

export function saveConfig(config: Config) {
  if (!existsSync(CONFIG_DIR)) mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}
