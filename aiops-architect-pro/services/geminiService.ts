import { GoogleGenAI, FunctionDeclaration, Type, Tool, GenerateContentResponse } from "@google/genai";
import { AI_SYSTEM_INSTRUCTION } from "../constants";
import { ActionProposal } from "../types";

const scaleServiceParams = {
  name: 'scaleService',
  parameters: {
    type: Type.OBJECT,
    properties: {
      serviceName: { type: Type.STRING, description: "Name of the service to scale" },
      replicas: { type: Type.NUMBER, description: "Target number of replicas" },
      reason: { type: Type.STRING, description: "Reason for scaling" }
    },
    required: ["serviceName", "replicas"]
  },
  description: "Scale a microservice to a specific number of replicas."
} as const;

const restartServiceParams = {
  name: 'restartService',
  parameters: {
    type: Type.OBJECT,
    properties: {
      serviceName: { type: Type.STRING, description: "Name of the service to restart" },
      reason: { type: Type.STRING, description: "Reason for restart" }
    },
    required: ["serviceName"]
  },
  description: "Restart a microservice instance."
} as const;

export const parseToolCall = (toolCall: any): ActionProposal | null => {
  if (toolCall.name === 'scaleService') {
    return {
      type: 'scale',
      target: toolCall.args.serviceName as string,
      details: `Scale to ${toolCall.args.replicas} replicas. Reason: ${toolCall.args.reason || 'Not specified'}`,
      status: 'pending'
    };
  }
  if (toolCall.name === 'restartService') {
    return {
      type: 'restart',
      target: toolCall.args.serviceName as string,
      details: `Restart service pods. Reason: ${toolCall.args.reason || 'Not specified'}`,
      status: 'pending'
    };
  }
  return null;
};

export class GeminiService {
  private ai: GoogleGenAI;
  private modelName = 'gemini-2.5-flash';

  constructor() {
    // Initialize with the environment variable directly.
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async sendMessage(
    history: { role: string; content: string }[],
    message: string
  ): Promise<{ text: string; action?: ActionProposal; reasoning?: string }> {
    try {
      const tools: Tool[] = [{
        functionDeclarations: [scaleServiceParams as FunctionDeclaration, restartServiceParams as FunctionDeclaration]
      }];

      const chat = this.ai.chats.create({
        model: this.modelName,
        config: {
          systemInstruction: AI_SYSTEM_INSTRUCTION,
          temperature: 0.4,
          tools: tools,
          thinkingConfig: { thinkingBudget: 1024 }
        }
      });
      
      const response = await chat.sendMessage({ message });
      const text = response.text || "";
      
      const calls = response.functionCalls;
      let action: ActionProposal | undefined;

      if (calls && calls.length > 0) {
        action = parseToolCall(calls[0]);
      }
      
      return { text, action };

    } catch (error) {
      console.error("Gemini Error:", error);
      return { text: "Error communicating with AI Assistant. Please check the console.", reasoning: String(error) };
    }
  }
}

export const geminiService = new GeminiService();
