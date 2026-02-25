'use server';
/**
 * @fileOverview A Genkit flow that generates a brief and informative summary for a lesson.
 *
 * - generateLessonSummary - A function that generates a lesson summary based on its topic and objectives.
 * - GenerateLessonSummaryInput - The input type for the generateLessonSummary function.
 * - GenerateLessonSummaryOutput - The return type for the generateLessonSummary function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateLessonSummaryInputSchema = z.object({
  topic: z.string().describe('The main topic of the lesson.'),
  objectives: z.array(z.string()).describe('A list of key learning objectives for the lesson.'),
});
export type GenerateLessonSummaryInput = z.infer<typeof GenerateLessonSummaryInputSchema>;

const GenerateLessonSummaryOutputSchema = z.object({
  summary: z.string().describe('A brief and informative summary of the lesson, highlighting its main points.'),
});
export type GenerateLessonSummaryOutput = z.infer<typeof GenerateLessonSummaryOutputSchema>;

export async function generateLessonSummary(input: GenerateLessonSummaryInput): Promise<GenerateLessonSummaryOutput> {
  return generateLessonSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLessonSummaryPrompt',
  input: { schema: GenerateLessonSummaryInputSchema },
  output: { schema: GenerateLessonSummaryOutputSchema },
  prompt: `You are an AI assistant designed to help course creators by generating concise and informative lesson summaries.

Generate a brief summary for a lesson based on the following topic and key objectives. The summary should be engaging and help students quickly grasp the lesson's main points.

Lesson Topic: {{{topic}}}

Key Learning Objectives:
{{#each objectives}}- {{{this}}}
{{/each}}

Provide the summary in the specified JSON format.`,
});

const generateLessonSummaryFlow = ai.defineFlow(
  {
    name: 'generateLessonSummaryFlow',
    inputSchema: GenerateLessonSummaryInputSchema,
    outputSchema: GenerateLessonSummaryOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
