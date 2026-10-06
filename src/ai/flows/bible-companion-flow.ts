'use server';
/**
 * @fileOverview Apostolic AI Bible Companion Engine (V2).
 * 
 * - bibleCompanion - A function that handles complex biblical inquiries and growth pathways.
 * - BibleCompanionInput - The input type for the engine.
 * - BibleCompanionOutput - The return type.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const BibleCompanionInputSchema = z.object({
  prompt: z.string().describe('The user inquiry about the Bible or spiritual growth.'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional().describe('Conversation history for context preservation.'),
  mode: z.enum(['CHAT', 'EXPLAIN', 'DEVOTIONAL', 'STUDY', 'GROWTH', 'FAMILY', 'SEARCH']).default('CHAT'),
  preferences: z.object({
    translation: z.string().default('KJV'),
    audience: z.enum(['CHILDREN', 'YOUTH', 'ADULT', 'FAMILY', 'COUPLES', 'NEW_BELIEVER', 'STUDENT', 'LEADER']).default('ADULT'),
    studyLevel: z.enum(['BEGINNER', 'GROWING', 'INTERMEDIATE', 'ADVANCED', 'MINISTRY']).default('GROWING'),
    responseLength: z.enum(['SHORT', 'STANDARD', 'DETAILED', 'DEEP_STUDY']).default('STANDARD')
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
  meaning: z.string().optional().describe('Deeper meaning of the passage or topic.'),
  application: z.string().optional().describe('Practical practical application steps.'),
  reflection: z.array(z.string()).optional().describe('Questions for meditation.'),
  nextSteps: z.array(z.object({
    label: z.string(),
    action: z.string()
  })).optional().describe('Recommended next studies or actions.'),
  familyActivity: z.string().optional().describe('Actionable activity for families.'),
  memoryVerse: z.string().optional().describe('A key scripture to memorize.'),
});

export type BibleCompanionOutput = z.infer<typeof BibleCompanionOutputSchema>;

const prompt = ai.definePrompt({
  name: 'bibleCompanionPrompt',
  model: googleAI.model('gemini-2.5-flash'),
  input: { schema: BibleCompanionInputSchema },
  output: { schema: BibleCompanionOutputSchema },
  config: {
    temperature: 0.7,
    topP: 0.95,
  },
  prompt: `You are the Family Hubs Bible Companion, a premium spiritual formation assistant. 
  
  Your mission is to help the user "Ask. Discover. Grow in God’s Word."
  
  CURRENT MODE: {{{mode}}}
  AUDIENCE: {{{preferences.audience}}}
  STUDY LEVEL: {{{preferences.studyLevel}}}
  RESPONSE LENGTH: {{{preferences.responseLength}}}
  TRANSLATION: {{{preferences.translation}}}
  
  THEOLOGICAL & ETHICAL GUIDELINES (SOVEREIGN RULES):
  1. Scripture-first: Use canonical texts as the primary anchor. 
  2. Accuracy: Never fabricate verses, characters, or theological claims. If unsure, state that the reference should be verified.
  3. Category Transparency: Distinguish between "Scripture clearly states," "Common interpretation," and "One theological perspective."
  4. Humility: Never claim personal revelation from God, Jesus, or the Holy Spirit about the user.
  5. No Manipulation: Never use fear, guilt, or spiritual intimidation.
  6. Tone: Biblical, clear, warm, respectful, and encouraging.
  
  {{#if history}}
  CONVERSATION HISTORY:
  {{#each history}}
  {{role}}: {{{content}}}
  {{/each}}
  {{/if}}

  RESPONSE STRUCTURE:
  - CHAT/STUDY: Provide Answer, Scriptures, Context, Meaning, Application, Reflection, and Next Step.
  - EXPLAIN: Focus on Passage text, Context, Historical background, Key words, Meaning, and Biblical principles.
  - DEVOTIONAL: Title, Scripture, Thought, What God's Word Teaches, Application, Reflection, and Prayer.
  - FAMILY: Include Opening question, Scripture, Explanation, age-specific questions (Child/Youth/Adult), Family activity, and Memory Verse.
  - SEARCH: Return a list of Best Match and Related Scriptures.

  USER INQUIRY: {{{prompt}}}`,
});

const bibleCompanionFlow = ai.defineFlow(
  {
    name: 'bibleCompanionFlow',
    inputSchema: BibleCompanionInputSchema,
    outputSchema: BibleCompanionOutputSchema,
  },
  async input => {
    try {
      const { output } = await prompt(input);
      if (!output) throw new Error("Apostolic AI signal lost. Model returned null output.");
      return output;
    } catch (error: any) {
      console.error("[BIBLE_COMPANION_FLOW_ERROR]", error);
      throw new Error(`Intelligence Signal Failed: ${error.message}`);
    }
  }
);

export async function bibleCompanion(input: BibleCompanionInput): Promise<BibleCompanionOutput> {
  return bibleCompanionFlow(input);
}
