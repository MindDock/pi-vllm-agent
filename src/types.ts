import { z } from "zod";

/**
 * Agent Tool Definition
 */
export interface AgentTool<TParams = any> {
  name: string;
  description: string;
  params: z.ZodSchema<TParams>;
  run: (params: TParams) => Promise<string>;
}

/**
 * OpenAI-compatible tool definition
 */
export interface ToolDefinition {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: any;
  };
}

/**
 * Tool call from LLM
 */
export interface ToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

/**
 * Chat message
 */
export interface Message {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
}

/**
 * Agent configuration
 */
export interface AgentConfig {
  name: string;
  description?: string;
  model: string;
  systemPrompt?: string;
  tools: AgentTool[];
  maxTokens?: number;
  temperature?: number;
}

/**
 * Agent run options
 */
export interface RunOptions {
  onMessage?: (message: string) => void;
  onToolCall?: (tool: { name: string; params: any }) => void;
  onToolResult?: (result: string) => void;
}

/**
 * Configuration file structure
 */
export interface Config {
  baseUrl: string;
  apiKey: string;
  model: string;
  defaultWorkDir: string;
  maxTokens: number;
  temperature: number;
}
