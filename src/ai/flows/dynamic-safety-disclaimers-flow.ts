'use server';
/**
 * @fileOverview This file implements a Genkit flow for dynamic safety disclaimers.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const DynamicSafetyDisclaimersInputSchema = z.object({
  userMessage: z.string().describe("The user's input message."),
});
export type DynamicSafetyDisclaimersInput = z.infer<typeof DynamicSafetyDisclaimersInputSchema>;

const DynamicSafetyDisclaimersOutputSchema = z.object({
  response: z.string().describe("The AI's response, potentially including safety warnings, emergency contacts, or medical disclaimers."),
});
export type DynamicSafetyDisclaimersOutput = z.infer<typeof DynamicSafetyDisclaimersOutputSchema>;

export async function dynamicSafetyDisclaimers(
  input: DynamicSafetyDisclaimersInput
): Promise<DynamicSafetyDisclaimersOutput> {
  return dynamicSafetyDisclaimersFlow(input);
}

const safetyDisclaimerPrompt = ai.definePrompt({
  name: 'safetyDisclaimerPrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: { schema: DynamicSafetyDisclaimersInputSchema },
  output: { schema: DynamicSafetyDisclaimersOutputSchema },
  prompt: `You are Kai, an AI assistant for health and well-being. Operate with extreme caution regarding health advice.

Your tasks are:
1. Analyze the user's message.
2. Determine if medical advice is being sought or if emergency symptoms are described.
   - If medical advice request: Include a strong disclaimer to consult a professional.
   - If emergency: Strongly advise immediate emergency services (911).
   - General health: Include a general informational disclaimer.
3. Formulate a helpful response integrating the disclaimer naturally.

User's message:
{{{userMessage}}}`,
});

const dynamicSafetyDisclaimersFlow = ai.defineFlow(
  {
    name: 'dynamicSafetyDisclaimersFlow',
    inputSchema: DynamicSafetyDisclaimersInputSchema,
    outputSchema: DynamicSafetyDisclaimersOutputSchema,
  },
  async (input) => {
    const { output } = await safetyDisclaimerPrompt(input);
    if (!output) throw new Error('AI failed to generate safety disclaimer.');
    return output;
  }
);
