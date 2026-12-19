import { GoogleGenAI } from '@google/genai';

// Server-only: the key never reaches the browser.
export function getAI() {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) throw new Error('The AI service is not configured yet.');
  return new GoogleGenAI({ apiKey });
}

export function readBody(req: any): any {
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return req.body || {};
}
