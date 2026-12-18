import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error('GEMINI_API_KEY is missing in server/.env');
}

export const gemini = new GoogleGenAI({ apiKey });

export const geminiModel =
  process.env.GEMINI_MODEL || 'gemini-3.8-flash';
