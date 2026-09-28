import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY || 'AQ.Ab8RN6LEwnbye_lregVvYlCJ5ts0_jIntp_5ZQG8PexilPnfvw'
    })
  ],
  model: 'googleai/gemini-2.5-flash',
});
