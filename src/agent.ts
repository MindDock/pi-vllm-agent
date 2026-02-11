import OpenAI from "openai";
import { zodToJsonSchema } from "zod-to-json-schema";
import {
  AgentConfig,
  AgentTool,
  ToolDefinition,
  Message,
  ToolCall,
  RunOptions,
} from "./types.js";

/**
 * Simple Agent implementation using OpenAI SDK
 */
export class Agent {
  private client: OpenAI;
  private config: AgentConfig;
  private messages: Message[] = [];
  private tools: ToolDefinition[] = [];
  private toolMap: Map<string, AgentTool> = new Map();

  constructor(client: OpenAI, config: AgentConfig) {
    this.client = client;
    this.config = config;

    // Convert tools to OpenAI format
    this.tools = config.tools.map((tool) => {
      this.toolMap.set(tool.name, tool);
      return {
        type: "function" as const,
        function: {
          name: tool.name,
          description: tool.description,
          parameters: zodToJsonSchema(tool.params),
        },
      };
    });

    // Initialize with system prompt
    if (config.systemPrompt) {
      this.messages.push({
        role: "system",
        content: config.systemPrompt,
      });
    }
  }

  /**
   * Clear conversation context
   */
  clearContext() {
    this.messages = [];
    if (this.config.systemPrompt) {
      this.messages.push({
        role: "system",
        content: this.config.systemPrompt,
      });
    }
  }

  /**
   * Run the agent with a user message
   */
  async run(userMessage: string, options: RunOptions = {}): Promise<string> {
    // Add user message
    this.messages.push({
      role: "user",
      content: userMessage,
    });

    let fullResponse = "";
    let maxIterations = 10;

    while (maxIterations-- > 0) {
      // Call LLM
      const response = await this.client.chat.completions.create({
        model: this.config.model,
        messages: this.messages as any,
        tools: this.tools.length > 0 ? (this.tools as any) : undefined,
        tool_choice: this.tools.length > 0 ? "auto" : undefined,
        max_tokens: this.config.maxTokens || 4096,
        temperature: this.config.temperature ?? 0.7,
      });

      const assistantMessage = response.choices[0].message;

      // Handle tool calls
      if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
        // Add assistant message with tool calls
        this.messages.push({
          role: "assistant",
          content: assistantMessage.content || "",
          tool_calls: assistantMessage.tool_calls as ToolCall[],
        });

        // Execute each tool call
        for (const toolCall of assistantMessage.tool_calls) {
          const toolName = toolCall.function.name;
          const toolParams = JSON.parse(toolCall.function.arguments);

          options.onToolCall?.({ name: toolName, params: toolParams });

          const tool = this.toolMap.get(toolName);
          let result: string;

          if (tool) {
            try {
              result = await tool.run(toolParams);
            } catch (err: any) {
              result = `Error: ${err.message}`;
            }
          } else {
            result = `Error: Tool '${toolName}' not found`;
          }

          options.onToolResult?.(result);

          // Add tool result to messages
          this.messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: result,
          });
        }

        // Continue loop to get next response
        continue;
      }

      // No tool calls, just text response
      const content = assistantMessage.content || "";
      fullResponse += content;

      // Add to messages
      this.messages.push({
        role: "assistant",
        content: content,
      });

      // Stream the response
      options.onMessage?.(content);

      break;
    }

    return fullResponse;
  }

  /**
   * Get all available tools
   */
  get availableTools(): AgentTool[] {
    return Array.from(this.toolMap.values());
  }
}

/**
 * Create an agent instance
 */
export function createAgent(
  client: OpenAI,
  config: Omit<AgentConfig, "tools"> & { tools?: AgentTool[] }
): Agent {
  return new Agent(client, {
    ...config,
    tools: config.tools || [],
  });
}
