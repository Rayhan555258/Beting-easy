
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION, ANALYSIS_PROMPT } from "../constants";

export class GeminiService {
  /**
   * Sends a message to Gemini and returns the response text.
   */
  async chat(message: string, history: { role: 'user' | 'model'; text: string }[]) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      
      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
        history: history.map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        })),
      });

      const response = await chat.sendMessage({ message });
      return response.text;
    } catch (error) {
      console.error("Gemini Error:", error);
      return "দুঃখিত, আমি এই মুহূর্তে উত্তর দিতে পারছি না। অনুগ্রহ করে পরে চেষ্টা করুন।";
    }
  }

  /**
   * Analyzes a specific match and returns structured JSON probability data.
   */
  async analyzeMatch(teamA: string, teamB: string, league: string) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const prompt = ANALYSIS_PROMPT(teamA, teamB, league);

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              winA_prob: { type: Type.NUMBER },
              draw_prob: { type: Type.NUMBER },
              winB_prob: { type: Type.NUMBER },
              reasoning: { type: Type.STRING },
              recommended_bet: { type: Type.STRING }
            },
            required: ["winA_prob", "draw_prob", "winB_prob", "reasoning", "recommended_bet"]
          }
        }
      });

      return JSON.parse(response.text || "{}");
    } catch (error) {
      console.error("Analysis Error:", error);
      return null;
    }
  }
}

export const gemini = new GeminiService();
