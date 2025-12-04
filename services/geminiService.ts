import { GoogleGenAI, Type } from "@google/genai";
import { Driver, Track } from "../types";
import { generateId } from "./storageService";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateGT7Data = async (): Promise<{ drivers: Driver[], tracks: Track[] }> => {
  if (!process.env.API_KEY) {
    console.warn("API Key missing for Gemini");
    return { drivers: [], tracks: [] };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate a list of 8 diverse Gran Turismo 7 drivers with realistic GT3/GT4 cars and 5 real-world race tracks featured in the game.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            drivers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  carModel: { type: Type.STRING },
                },
                required: ["name", "carModel"]
              }
            },
            tracks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  lengthKm: { type: Type.NUMBER },
                },
                required: ["name", "lengthKm"]
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const rawData = JSON.parse(text);

    const drivers: Driver[] = rawData.drivers.map((d: any) => ({
      id: generateId(),
      name: d.name,
      carModel: d.carModel,
      carImage: `https://picsum.photos/seed/${d.carModel.replace(/\s/g, '')}/400/250`
    }));

    const tracks: Track[] = rawData.tracks.map((t: any) => ({
      id: generateId(),
      name: t.name,
      lengthKm: t.lengthKm,
      trackImage: `https://picsum.photos/seed/${t.name.replace(/\s/g, '')}/400/250`
    }));

    return { drivers, tracks };

  } catch (error) {
    console.error("Gemini generation error:", error);
    throw error;
  }
};