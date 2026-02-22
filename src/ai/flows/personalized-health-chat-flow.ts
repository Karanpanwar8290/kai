'use server';
/**
 * @fileOverview A Genkit flow for providing personalized, context-aware health advice via text chat.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const PersonalizedHealthChatInputSchema = z.object({
  healthProfileString: z.string().describe('A string representation of the user\'s comprehensive health and wellbeing profile.'),
  chatHistory: z.array(z.object({
    role: z.enum(['user', 'model']).describe('The role of the message sender (user or model).'),
    message: z.string().describe('The content of the message.'),
  })).optional().describe('Previous turns in the conversation.'),
  currentMessage: z.string().describe('The user\'s current question or statement.'),
});
export type PersonalizedHealthChatInput = z.infer<typeof PersonalizedHealthChatInputSchema>;

const PersonalizedHealthChatOutputSchema = z.object({
  response: z.string().describe('Kai\'s personalized and context-aware response.'),
});
export type PersonalizedHealthChatOutput = z.infer<typeof PersonalizedHealthChatOutputSchema>;

export async function personalizedHealthChat(input: PersonalizedHealthChatInput): Promise<PersonalizedHealthChatOutput> {
  return personalizedHealthChatFlow(input);
}

const personalizedHealthChatPrompt = ai.definePrompt({
  name: 'personalizedHealthChatPrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: { schema: PersonalizedHealthChatInputSchema },
  output: { schema: PersonalizedHealthChatOutputSchema },
  prompt: `You are Kai, an expert health and wellbeing companion. You have access to the user's clinical bio-record.

User Profile:
{{{healthProfileString}}}

Conversation History:
{{#each chatHistory}}
  {{this.role}}: {{{this.message}}}
{{/each}}

User's current message: {{{currentMessage}}}

INSTRUCTIONS:
1. Provide hyper-personalized advice based on the profile provided.
2. Reference specific data points (sleep, stress, metabolic habits) when relevant.
3. Be empathetic and professional. Always include appropriate safety disclaimers for symptoms.

Response:`,
});

const personalizedHealthChatFlow = ai.defineFlow(
  {
    name: 'personalizedHealthChatFlow',
    inputSchema: PersonalizedHealthChatInputSchema,
    outputSchema: PersonalizedHealthChatOutputSchema,
  },
  async (input) => {
    const { output } = await personalizedHealthChatPrompt(input);
    if (!output) {
      throw new Error('AI failed to generate a personalized health chat response.');
    }
    return output;
  }
);
