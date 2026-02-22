'use server';
/**
 * @fileOverview This file implements a Genkit flow for multilingual communication.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const MultilingualCommunicationInputSchema = z.object({
  text: z.string().describe('The user\'s message in any language.'),
  languageHint:
    z.string().optional().describe(
      'An optional hint about the user\'s preferred language (e.g., "en", "es", "fr").'
    ),
});
export type MultilingualCommunicationInput = z.infer<
  typeof MultilingualCommunicationInputSchema
>;

const MultilingualCommunicationOutputSchema = z.object({
  response: z
    .string()
    .describe(
      "The AI's response in the detected or preferred language."
    ),
  detectedLanguage: z
    .string()
    .describe(
      'The ISO 639-1 code (e.g., "en", "es", "fr") of the language detected from the user\'s message.'
    ),
});
export type MultilingualCommunicationOutput = z.infer<
  typeof MultilingualCommunicationOutputSchema
>;

export async function multilingualCommunication(
  input: MultilingualCommunicationInput
): Promise<MultilingualCommunicationOutput> {
  return multilingualCommunicationFlow(input);
}

const multilingualCommunicationPrompt = ai.definePrompt({
  name: 'multilingualCommunicationPrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: { schema: MultilingualCommunicationInputSchema },
  output: { schema: MultilingualCommunicationOutputSchema },
  prompt: `You are Kai, an AI assistant providing health and wellbeing guidance.
1. Detect the primary language of the user's message.
2. Formulate a relevant response.
3. Respond in the detected language (prioritizing 'languageHint' if applicable).

User message: {{{text}}}
{{#if languageHint}}User preferred response language hint: {{{languageHint}}}{{/if}}`,
});

const multilingualCommunicationFlow = ai.defineFlow(
  {
    name: 'multilingualCommunicationFlow',
    inputSchema: MultilingualCommunicationInputSchema,
    outputSchema: MultilingualCommunicationOutputSchema,
  },
  async (input) => {
    const { output } = await multilingualCommunicationPrompt(input);
    if (!output) {
      throw new Error('AI failed to generate a multilingual response.');
    }
    return output;
  }
);
