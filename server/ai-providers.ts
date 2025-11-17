import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenAI } from "@google/genai";

/*
Follow these instructions when using this file:
- OpenAI: the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
- Anthropic: the newest Anthropic model is "claude-sonnet-4-20250514", not "claude-3-7-sonnet-20250219", "claude-3-5-sonnet-20241022" nor "claude-3-sonnet-20240229"
- Gemini: the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"
*/

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function queryOpenAI(prompt: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{ role: "user", content: prompt }],
      max_completion_tokens: 8192,
    });

    return response.choices[0].message.content || "No response generated";
  } catch (error) {
    console.error("OpenAI error:", error);
    throw new Error(`OpenAI query failed: ${error}`);
  }
}

export async function queryAnthropic(prompt: string): Promise<string> {
  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 8192,
      messages: [{ role: "user", content: prompt }],
    });

    const content = message.content[0];
    if (content.type === "text") {
      return content.text;
    }
    return "No response generated";
  } catch (error) {
    console.error("Anthropic error:", error);
    throw new Error(`Anthropic query failed: ${error}`);
  }
}

export async function queryGemini(prompt: string): Promise<string> {
  try {
    const response = await gemini.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || "No response generated";
  } catch (error) {
    console.error("Gemini error:", error);
    throw new Error(`Gemini query failed: ${error}`);
  }
}

export function checkUrlInResponse(response: string, url: string): boolean {
  if (!url) return false;
  const cleanUrl = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const cleanResponse = response.toLowerCase();
  const cleanUrlLower = cleanUrl.toLowerCase();
  
  return (
    cleanResponse.includes(cleanUrlLower) ||
    cleanResponse.includes(url.toLowerCase())
  );
}
