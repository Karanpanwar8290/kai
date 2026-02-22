'use server';
/**
 * @fileOverview A Genkit flow for providing personalized, context-aware health and wellbeing advice via text chat.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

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
  input: { schema: PersonalizedHealthChatInputSchema },
  output: { schema: PersonalizedHealthChatOutputSchema },
  prompt: `You are Kai, an expert health and wellbeing companion. You have access to the user's DEEP health profile.

User Profile:
{{{healthProfileString}}}

Conversation History:
{{#each chatHistory}}
  {{this.role}}: {{{this.message}}}
{{/each}}

User's current message: {{{currentMessage}}}

INSTRUCTIONS:
1. Provide hyper-personalized advice. If they mention sleep, reference their specific sleep data. If they mention stress, reference their coping mechanisms.
2. Be empathetic and professional.
3. Use a biopsychosocial approach (consider mind, body, and social environment).
4. Always include safety disclaimers for medical conditions.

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
      throw new Error('AI failed to generate a response for the personalized health chat.');
    }
    return output;
  }
);
