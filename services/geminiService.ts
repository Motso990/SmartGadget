import { GoogleGenAI, Type } from "@google/genai";
import { Review, Sentiment } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeReviewSentiment = async (
  reviewText: string, 
  imagePart?: { inlineData: { data: string; mimeType: string } }
): Promise<Partial<Review>> => {
  if (!apiKey) {
    // Fallback if no API key is provided for demo purposes
    console.warn("No API Key provided, returning mock sentiment.");
    return {
      sentiment: Sentiment.NEUTRAL,
      sentimentScore: 5,
      keywords: ['demo mode', 'no api key'],
      imageAnalysis: imagePart ? 'Demo: Image analysis requires a valid API key.' : undefined
    };
  }

  try {
    const parts: any[] = [
      { text: `Analyze the sentiment of this product review: "${reviewText}".` }
    ];

    if (imagePart) {
      parts.push(imagePart);
      parts.push({ text: "The user also uploaded an image of the product. Analyze the image for any visible defects, product type confirmation, or context that matches the review. Provide a brief description of what is seen in the 'imageAnalysis' field." });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: {
              type: Type.STRING,
              enum: [Sentiment.POSITIVE, Sentiment.NEGATIVE, Sentiment.NEUTRAL],
              description: "The overall sentiment of the review.",
            },
            score: {
              type: Type.NUMBER,
              description: "A sentiment score from 1 (very negative) to 10 (very positive).",
            },
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3-5 key phrases contributing to the sentiment.",
            },
            imageAnalysis: {
              type: Type.STRING,
              description: "A brief analysis of the uploaded image if present (e.g., 'Image shows a frayed cable'). If no image, return empty string.",
            }
          },
          required: ["sentiment", "score", "keywords"],
        },
      },
    });

    const json = JSON.parse(response.text || '{}');
    
    return {
      sentiment: json.sentiment as Sentiment,
      sentimentScore: json.score,
      keywords: json.keywords,
      imageAnalysis: json.imageAnalysis,
    };
  } catch (error) {
    console.error("Gemini Sentiment Analysis Error:", error);
    return {
      sentiment: Sentiment.NEUTRAL,
      sentimentScore: 5,
      keywords: ['error analyzing'],
    };
  }
};

export const createChatSession = () => {
  if (!apiKey) return null;
  
  return ai.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: `You are a helpful, professional, and technical Customer Support AI Agent for 'SmartGadget'. 
      Your goal is to assist customers with complaints, queries, and technical issues regarding our products: Speaker Boxes, Cables/Wireless Chargers, and Power Banks.
      Be concise, empathetic, and solution-oriented. If a user has a complaint, apologize and offer troubleshooting steps.`,
    },
  });
};