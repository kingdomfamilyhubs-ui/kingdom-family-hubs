
'use server';
/**
 * @fileOverview AI Text Translation Agent.
 *
 * - translateText - Translates any string from English to Chichewa.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const TranslateTextInputSchema = z.object({
  text: z.string().describe('The English text to translate.'),
});

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text in Chichewa.'),
});

const translatePrompt = ai.definePrompt({
  name: 'translatePrompt',
  model: googleAI.model('gemini-2.5-flash'),
  input: {schema: TranslateTextInputSchema},
  output: {schema: TranslateTextOutputSchema},
  prompt: `You are an expert spiritual and linguistic translator for Growing In Faith Global Church.
Your task is to translate the following text from English to Chichewa (Nyanja).

Maintain the spiritual authority, tone, and specific terminology of the church.
If the text is an article title, keep it impactful.
If the text is long, ensure the flow is natural for a native Chichewa speaker.

Text to translate:
{{{text}}}`,
});

export const translateText = ai.defineFlow(
  {
    name: 'translateText',
    inputSchema: TranslateTextInputSchema,
    outputSchema: TranslateTextOutputSchema,
  },
  async input => {
    // PROTECTIVE SIGNAL: Ensure the input text is not empty
    if (!input.text || input.text.trim() === '') {
      return { translatedText: "" };
    }
    
    const {output} = await translatePrompt(input);
    if (!output) throw new Error('AI failed to translate text.');
    return output;
  }
);
