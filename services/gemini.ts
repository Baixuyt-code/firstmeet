import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AspectRatio, ImageSize, GeneratedContent, SocialPostData } from "../types";

// Initialize the client. 
// Note: We create a new instance in functions if we need to ensure the latest key, 
// but for the process.env.API_KEY injection pattern, this static init is often fine 
// provided the env var is set. 
// However, the prompt specifically mentions creating a new instance right before API calls
// for the key selection flow. We will follow that pattern.

const getClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
}

export const generateTextContent = async (idea: string, tone: string): Promise<GeneratedContent> => {
  const ai = getClient();
  
  const prompt = `
    You are an expert social media manager. 
    Topic: "${idea}"
    Tone: "${tone}"

    Generate 3 distinct posts:
    1. LinkedIn: Professional, longer form, structured.
    2. Twitter/X: Short, punchy, under 280 characters, engaging.
    3. Instagram: Visual-focused caption, use emojis and hashtags.

    For each, also provide a specific, detailed image generation prompt that would suit the post content and the platform's aesthetic.
  `;

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      linkedin: {
        type: Type.OBJECT,
        properties: {
          platform: { type: Type.STRING, enum: ['LinkedIn'] },
          text: { type: Type.STRING },
          imagePrompt: { type: Type.STRING },
          suggestedAspectRatio: { type: Type.STRING, enum: ['1:1', '4:3'] } // LinkedIn safe defaults
        },
        required: ['platform', 'text', 'imagePrompt']
      },
      twitter: {
        type: Type.OBJECT,
        properties: {
          platform: { type: Type.STRING, enum: ['Twitter'] },
          text: { type: Type.STRING },
          imagePrompt: { type: Type.STRING },
          suggestedAspectRatio: { type: Type.STRING, enum: ['16:9'] } // Twitter optimal
        },
        required: ['platform', 'text', 'imagePrompt']
      },
      instagram: {
        type: Type.OBJECT,
        properties: {
          platform: { type: Type.STRING, enum: ['Instagram'] },
          text: { type: Type.STRING },
          imagePrompt: { type: Type.STRING },
          suggestedAspectRatio: { type: Type.STRING, enum: ['1:1', '3:4'] } // Insta optimal
        },
        required: ['platform', 'text', 'imagePrompt']
      }
    },
    required: ['linkedin', 'twitter', 'instagram']
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        systemInstruction: "You are a creative social media expert. Always return valid JSON."
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text) as GeneratedContent;
      // Enforce aspect ratio overrides if model guesses weirdly, although schema restricts it.
      // We map string to enum just to be safe in TS land
      return data;
    }
    throw new Error("No content generated");
  } catch (error) {
    console.error("Text generation error:", error);
    throw error;
  }
};

export const generateImage = async (
  prompt: string, 
  aspectRatio: AspectRatio, 
  size: ImageSize
): Promise<string> => {
  const ai = getClient();
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
          imageSize: size
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Image generation error:", error);
    throw error;
  }
};
