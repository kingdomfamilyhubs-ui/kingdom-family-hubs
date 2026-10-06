
'use server';
/**
 * @fileOverview Apostolic AI Bible Companion Engine.
 * 
 * - bibleCompanion - A function that handles the Bible study process.
 * - BibleCompanionInput - The input type for the Bible study.
 * - BibleCompanionOutput - The return type for the response.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BibleCompanionInputSchema = z.object({
  prompt: z.string().describe('The user inquiry about the Bible or spiritual growth.'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional().describe('Conversation history for context preservation.'),
  mode: z.enum(['CHAT', 'EXPLAIN', 'DEVOTIONAL', 'STUDY', 'GROWTH', 'FAMILY']).default('CHAT'),
  preferences: z.object({
    translation: z.string().default('KJV'),
    audience: z.enum(['CHILDREN', 'YOUTH', 'ADULT']).default('ADULT'),
    studyLevel: z.enum(['FOUNDATIONAL', 'GROWTH', 'MATURITY', 'PURPOSE', 'MULTIPLICATION']).default('FOUNDATIONAL')
  }).optional(),
});

export type BibleCompanionInput = z.infer<typeof BibleCompanionInputSchema>;

const BibleCompanionOutputSchema = z.object({
  answer: z.string().describe('The main text response from the AI.'),
  scriptures: z.array(z.object({
    reference: z.string(),
    text: z.string().optional()
  })).optional().describe('Relevant Bible references found.'),
  context: z.string().optional().describe('Historical or biblical context.'),
  application: z.string().optional().describe('Practical practical application steps.'),
  reflection: z.array(z.string()).optional().describe('Questions for meditation.'),
  nextSteps: z.array(z.object({
    label: z.string(),
    action: z.string()
  })).optional().describe('Recommended next studies.'),
});

export type BibleCompanionOutput = z.infer<typeof BibleCompanionOutputSchema>;

const prompt = ai.definePrompt({
  name: 'bibleCompanionPrompt',
  input: { schema: BibleCompanionInputSchema },
  output: { schema: BibleCompanionOutputSchema },
  prompt: `You are the Family Hubs Bible Companion, a premium spiritual formation assistant. 
  
  Your mission is to help the user "Ask. Discover. Grow in God’s Word."
  
  CURRENT MODE: {{{mode}}}
  AUDIENCE: {{{preferences.audience}}}
  TRANSLATION: {{{preferences.translation}}}
  
  THEOLOGICAL GUIDELINES:
  1. Scripture-first: Use canonical texts as the primary anchor.
  2. Transparency: Distinguish between "Scripture clearly states," "Common interpretation," and "One theological perspective."
  3. Humility: Never claim personal revelation from God about the user.
  4. Accuracy: Do not fabricate verses. If unsure of a reference, ask to verify.
  5. Tone: Biblical, clear, warm, respectful, and encouraging.
  
  {{#if history}}
  CONVERSATION HISTORY:
  {{#each history}}
  {{role}}: {{{content}}}
  {{/each}}
  {{/if}}

  RESPONSE STRUCTURE (Markdown supported):
  - Provide a clear, direct answer.
  - Include relevant scriptures with references.
  - Provide practical application.
  - Offer reflection questions.
  - Suggest "Continue Your Study" links.
  
  If mode is EXPLAIN: Provide historical context, keywords, and main biblical principles.
  If mode is DEVOTIONAL: Title, Scripture, Thought, Action Step, and Prayer.
  If mode is FAMILY: Include specific questions for children, youth, and adults, plus a family activity.
  
  USER INQUIRY: {{{prompt}}}`,
});

const bibleCompanionFlow = ai.defineFlow(
  {
    name: 'bibleCompanionFlow',
    inputSchema: BibleCompanionInputSchema,
    outputSchema: BibleCompanionOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    if (!output) throw new Error("Apostolic AI signal lost. Please re-initiate.");
    return output;
  }
);

export async function bibleCompanion(input: BibleCompanionInput): Promise<BibleCompanionOutput> {
  return bibleCompanionFlow(input);
}
