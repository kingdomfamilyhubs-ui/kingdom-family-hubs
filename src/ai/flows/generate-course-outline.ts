'use server';
/**
 * @fileOverview An AI agent that generates a detailed course outline based on a topic and target audience.
 *
 * - generateCourseOutline - A function that handles the course outline generation process.
 * - GenerateCourseOutlineInput - The input type for the generateCourseOutline function.
 * - GenerateCourseOutlineOutput - The return type for the generateCourseOutline function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const maxDuration = 60; // Extend timeout for long-running AI generation

const GenerateCourseOutlineInputSchema = z.object({
  topic: z.string().describe('The main topic or subject of the course.'),
  targetAudience: z
    .string()
    .describe('The intended audience for whom the course is designed.'),
});
export type GenerateCourseOutlineInput = z.infer<
  typeof GenerateCourseOutlineInputSchema
>;

const GenerateCourseOutlineOutputSchema = z.object({
  title: z.string().describe('The suggested title for the course.'),
  sections: z
    .array(
      z.object({
        title: z.string().describe('The title of the course section.'),
        lessons: z
          .array(z.string().describe('The title of a lesson within the section.'))
          .describe('A list of lessons under this section.'),
      })
    )
    .describe('A list of sections, each containing lessons, for the course.'),
});
export type GenerateCourseOutlineOutput = z.infer<
  typeof GenerateCourseOutlineOutputSchema
>;

export async function generateCourseOutline(
  input: GenerateCourseOutlineInput
): Promise<GenerateCourseOutlineOutput> {
  return generateCourseOutlineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCourseOutlinePrompt',
  input: {schema: GenerateCourseOutlineInputSchema},
  output: {schema: GenerateCourseOutlineOutputSchema},
  prompt: `You are an expert course content creator. Your task is to generate a detailed course outline including sections and lessons.

Based on the following topic and target audience, create a comprehensive course outline.

Topic: {{{topic}}}
Target Audience: {{{targetAudience}}}

Ensure the outline is logical, thorough, and appropriate for the specified audience.
`,
});

const generateCourseOutlineFlow = ai.defineFlow(
  {
    name: 'generateCourseOutlineFlow',
    inputSchema: GenerateCourseOutlineInputSchema,
    outputSchema: GenerateCourseOutlineOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) throw new Error('AI failed to generate a valid outline.');
    return output;
  }
);
