import { config } from 'dotenv';
config();

import '@/ai/flows/generate-course-outline.ts';
import '@/ai/flows/generate-lesson-summary.ts';
import '@/ai/flows/generate-course-description.ts';
import '@/ai/flows/generate-audio-flow.ts';
import '@/ai/flows/translate-text.ts';
