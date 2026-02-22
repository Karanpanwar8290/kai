'use server';
/**
 * @fileOverview This file implements a Genkit flow for multilingual communication.
 * It allows users to interact with the AI assistant Kai in their preferred language
 * and receive responses in the same language, ensuring clear and accessible health advice.
 *
 * - multilingualCommunication - A wrapper function to trigger the multilingual communication flow.
 * - MultilingualCommunicationInput - The input type for the multilingualCommunication function.
 * - MultilingualCommunicationOutput - The return type for the multilingualCommunication function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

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
  input: {schema: MultilingualCommunicationInputSchema},
  output: {schema: MultilingualCommunicationOutputSchema},
  prompt: `You are Kai, an AI assistant providing health and wellbeing guidance.
Your goal is to communicate clearly and accessibly in the user's language.

1. Detect the primary language of the user's message.
2. Formulate a helpful, empathetic, and relevant health or wellbeing response based on the message.
3. Respond in the detected language. If a 'languageHint' is provided and is a valid language, prioritize responding in that language if it makes sense for the conversation.
4. Ensure the response adheres to general health advice and does not provide specific medical diagnoses or treatment.

User message: {{{text}}}
{{#if languageHint}}
  User preferred response language hint: {{{languageHint}}}
{{/if}}

Please structure your response as a JSON object with two fields:
- "response": The AI's response in the detected/preferred language.
- "detectedLanguage": The ISO 639-1 code (e.g., "en", "es", "fr") of the language detected from the user's message.

Example JSON output:
{
  "response": "Hola! ¿Cómo puedo ayudarte hoy con tu salud y bienestar?",
  "detectedLanguage": "es"
}`,
});

const multilingualCommunicationFlow = ai.defineFlow(
  {
    name: 'multilingualCommunicationFlow',
    inputSchema: MultilingualCommunicationInputSchema,
    outputSchema: MultilingualCommunicationOutputSchema,
  },
  async (input) => {
    const {output} = await multilingualCommunicationPrompt(input);
    if (!output) {
      throw new Error('Failed to get a response from the multilingual communication prompt.');
    }
    return output;
  }
);
