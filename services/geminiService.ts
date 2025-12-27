
import { GoogleGenAI, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { Message } from "../types";

/**
 * Creates a new chat session using the latest API key from the environment.
 * It rebuilds the history from existing messages so context is preserved after key swaps.
 */
export const createChatSession = (history: Message[] = []): Chat => {
  // Always create a fresh client to pick up the latest process.env.API_KEY 
  // injected by the selection dialog.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const formattedHistory = history
    .filter(msg => msg.type === 'text' || msg.image || msg.voice)
    .map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text || (msg.image ? "[Sent Image]" : "[Sent Voice]") }]
    }));

  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.85,
      topP: 0.95,
      topK: 40,
    },
    // Maintain context flow
    history: formattedHistory.slice(-15),
  });
};

/**
 * Sends a message and filters out any unwanted "thinking" text.
 * Specifically handles 429/RESOURCE_EXHAUSTED errors by prompting a project switch.
 */
export const getBanglishResponse = async (chat: Chat, message: string) => {
  try {
    const result = await chat.sendMessage({ message });
    let text = result.text || "Hmm...";
    
    // Rigorous cleanup of any potential reasoning/thinking blocks
    text = text.replace(/<(thought|thinking)>[\s\S]*?<\/(thought|thinking)>/gi, '').trim();
    text = text.replace(/\[(thought|thinking)\][\s\S]*?\[\/(thought|thinking)\]/gi, '').trim();
    text = text.replace(/\(Thinking:.*?\)/gi, '').trim();
    text = text.replace(/^\s*\*.*?\*\s*$/gm, ''); 
    
    return text;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // Detect Quota/Rate Limit errors
    const errorMessage = error?.message?.toLowerCase() || "";
    const isQuotaError = 
      error?.status === 'RESOURCE_EXHAUSTED' || 
      error?.code === 429 ||
      errorMessage.includes('quota') || 
      errorMessage.includes('429') ||
      errorMessage.includes('limit exceeded');

    if (isQuotaError) {
      return "ERROR_429: Ei project er limit shesh hoye gese! 😫 Settings theke arekta free project select koro (Switch API Key).";
    }
    
    return "Net e problem korche... ektu pore try korba? 😔";
  }
};
