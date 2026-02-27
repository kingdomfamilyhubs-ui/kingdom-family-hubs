'use server';
/**
 * @fileOverview A Genkit flow to generate an engaging and concise course description.
 *
 * - generateCourseDescription - A function that handles the course description generation process.
 * - GenerateCourseDescriptionInput - The input type for the generateCourseDescription function.
 * - GenerateCourseDescriptionOutput - The return type for the generateCourseDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const maxDuration = 60;

const GenerateCourseDescriptionInputSchema = z.object({
  courseTitle: z.string().describe('The title of the course.'),
  courseOutline: z.string().describe('A detailed outline of the course content.'),
});
export type GenerateCourseDescriptionInput = z.infer<
  typeof GenerateCourseDescriptionInputSchema
>;

const GenerateCourseDescriptionOutputSchema = z.object({
  description: z.string().describe('An engaging and concise course description.'),
});
export type GenerateCourseDescriptionOutput = z.infer<
  typeof GenerateCourseDescriptionOutputSchema
>;

export async function generateCourseDescription(
  input: GenerateCourseDescriptionInput
): Promise<GenerateCourseDescriptionOutput> {
  return generateCourseDescriptionFlow(input);
}

const generateCourseDescriptionPrompt = ai.definePrompt({
  name: 'generateCourseDescriptionPrompt',
  input: {schema: GenerateCourseDescriptionInputSchema},
  output: {schema: GenerateCourseDescriptionOutputSchema},
  prompt: `You are an expert marketing copywriter specializing in educational content.

Your task is to create an engaging and concise course description that will attract potential students. The description should highlight the value and key takeaways of the course.

Use the following information:

Course Title: {{{courseTitle}}}
Course Outline:
{{{courseOutline}}}

Ensure the description is compelling, easy to understand, and clearly states what a student will gain.`,
});

const generateCourseDescriptionFlow = ai.defineFlow(
  {
    name: 'generateCourseDescriptionFlow',
    inputSchema: GenerateCourseDescriptionInputSchema,
    outputSchema: GenerateCourseDescriptionOutputSchema,
  },
  async input => {
    const {output} = await generateCourseDescriptionPrompt(input);
    if (!output) throw new Error('AI failed to generate a description.');
    return output;
  }
);
