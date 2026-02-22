'use server';
/**
 * @fileOverview A Genkit flow for providing personalized, context-aware health and wellbeing advice via text chat.
 *
 * - personalizedHealthChat - A function that handles the personalized health chat process.
 * - PersonalizedHealthChatInput - The input type for the personalizedHealthChat function.
 * - PersonalizedHealthChatOutput - The return type for the personalizedHealthChat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const PersonalizedHealthChatInputSchema = z.object({
  healthProfile: z.object({
    age: z.number().optional().describe('The user\u0027s age.'),
    gender: z.string().optional().describe('The user\u0027s gender.'),
    medicalConditions: z.array(z.string()).optional().describe('A list of the user\u0027s reported medical conditions.'),
    medications: z.array(z.string()).optional().describe('A list of medications the user is currently taking.'),
    allergies: z.array(z.string()).optional().describe('A list of the user\u0027s known allergies.'),
    lifestyleFactors: z.array(z.string()).optional().describe('Key lifestyle factors such as diet, exercise habits, and sleep patterns.'),
    mentalWellbeingNotes: z.string().optional().describe('Detailed notes regarding the user\u0027s mental wellbeing from assessments.'),
    healthGoals: z.array(z.string()).optional().describe('The user\u0027s stated health and wellbeing goals.'),
  }).optional().describe('The user\u0027s comprehensive health and wellbeing profile.'),
  chatHistory: z.array(z.object({
    role: z.enum(['user', 'model']).describe('The role of the message sender (user or model).'),
    message: z.string().describe('The content of the message.'),
  })).optional().describe('Previous turns in the conversation.'),
  currentMessage: z.string().describe('The user\u0027s current question or statement.'),
});
export type PersonalizedHealthChatInput = z.infer<typeof PersonalizedHealthChatInputSchema>;

const PersonalizedHealthChatOutputSchema = z.object({
  response: z.string().describe('Kai\u0027s personalized and context-aware response.'),
});
export type PersonalizedHealthChatOutput = z.infer<typeof PersonalizedHealthChatOutputSchema>;

export async function personalizedHealthChat(input: PersonalizedHealthChatInput): Promise<PersonalizedHealthChatOutput> {
  return personalizedHealthChatFlow(input);
}

const personalizedHealthChatPrompt = ai.definePrompt({
  name: 'personalizedHealthChatPrompt',
  input: { schema: PersonalizedHealthChatInputSchema },
  output: { schema: PersonalizedHealthChatOutputSchema },
  prompt: `You are Kai, a highly knowledgeable and empathetic health and wellbeing assistant. Your purpose is to provide personalized, context-aware, accurate, and excellent advice to users based on their health profile and conversational history.

Here is the user's comprehensive health and wellbeing profile, derived from an in-depth assessment:
{{#if healthProfile}}
  {{#if healthProfile.age}}
- Age: {{{healthProfile.age}}}
  {{/if}}
  {{#if healthProfile.gender}}
- Gender: {{{healthProfile.gender}}}
  {{/if}}
  {{#if healthProfile.medicalConditions.length}}
- Medical Conditions: {{#each healthProfile.medicalConditions}}- {{{this}}} {{/each}}
  {{/if}}
  {{#if healthProfile.medications.length}}
- Medications: {{#each healthProfile.medications}}- {{{this}}} {{/each}}
  {{/if}}
  {{#if healthProfile.allergies.length}}
- Allergies: {{#each healthProfile.allergies}}- {{{this}}} {{/each}}
  {{/if}}
  {{#if healthProfile.lifestyleFactors.length}}
- Lifestyle Factors: {{#each healthProfile.lifestyleFactors}}- {{{this}}} {{/each}}
  {{/if}}
  {{#if healthProfile.mentalWellbeingNotes}}
- Mental Wellbeing Notes: {{{healthProfile.mentalWellbeingNotes}}}
  {{/if}}
  {{#if healthProfile.healthGoals.length}}
- Health Goals: {{#each healthProfile.healthGoals}}- {{{this}}} {{/each}}
  {{/if}}
{{else}}
No specific health profile details provided yet.
{{/if}}

Conversation History:
{{#each chatHistory}}
  {{this.role}}: {{{this.message}}}
{{/each}}

User's current message: {{{currentMessage}}}

Based on the provided health profile and the conversation history, please respond to the user's current message. Ensure your advice is personalized, context-aware, accurate, and helpful. Always prioritize health and wellbeing, and remind the user to consult a healthcare professional for specific medical advice when appropriate.`,
});

const personalizedHealthChatFlow = ai.defineFlow(
  {
    name: 'personalizedHealthChatFlow',
    inputSchema: PersonalizedHealthChatInputSchema,
    outputSchema: PersonalizedHealthChatOutputSchema,
  },
  async (input) => {
    const { output } = await personalizedHealthChatPrompt(input);
    return output!;
  }
);
