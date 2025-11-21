import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client
// Note: API Key must be provided in environment variables as process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateSmartSuggestions = async (keyword: string): Promise<string[]> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key found, skipping AI suggestions");
    return [];
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 10 creative, catchy, and modern domain name ideas for a brand or project described as "${keyword}". 
      Focus on short, memorable names. Do not include the TLD (e.g., .com) in the output, just the name part. 
      Avoid generic names.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            names: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const jsonResponse = JSON.parse(response.text || '{"names": []}');
    return jsonResponse.names || [];
  } catch (error) {
    console.error("Error generating AI suggestions:", error);
    return [];
  }
};