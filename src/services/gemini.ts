import { GoogleGenAI, Type } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

const getAI = () => {
  if (!aiInstance) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not defined");
    }
    aiInstance = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiInstance;
};

export async function translateAndTranscribe(text: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Translate the following Chinese text to natural, spoken English. Response should be only the English translation. Text: "${text}"`,
    config: {
      temperature: 0.2,
    },
  });
  return response.text?.trim() || "";
}

export async function identifySceneAndKeywords(conversation: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this conversation snippet and return a JSON object with 'scene' (one word, like 'Shopping', 'Meeting', 'Dining') and 'keywords' (array of 3-5 key terms).
    Conversation:
    ${conversation}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          scene: { type: Type.STRING },
          keywords: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["scene", "keywords"]
      }
    }
  });
  
  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    return { scene: "Casual", keywords: [] };
  }
}

export async function generateArenaResponse(history: any[], currentInput: string, scene: string) {
  const ai = getAI();
  const historyText = history.map(h => `${h.role === 'user' ? 'User' : 'AI'}: ${h.text}`).join('\n');
  
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Continue this English learning roleplay in the scene: ${scene}. 
    History:
    ${historyText}
    
    User just said: ${currentInput}
    
    Respond as the counterpart in the scene. Provide correction in brackets if the user's English is unnatural.
    Response format: "AI: [Response] (Correction if needed)"`,
    config: {
      temperature: 0.7,
    }
  });
  
  return response.text?.trim() || "";
}
