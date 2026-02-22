'use server';
/**
 * @fileOverview This file implements a Genkit flow for dynamic safety disclaimers.
 *
 * - dynamicSafetyDisclaimers - A function that intelligently identifies context and presents relevant safety warnings, emergency contact suggestions, and medical disclaimers.
 * - DynamicSafetyDisclaimersInput - The input type for the dynamicSafetyDisclaimers function.
 * - DynamicSafetyDisclaimersOutput - The return type for the dynamicSafetyDisclaimers function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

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
  input: {schema: DynamicSafetyDisclaimersInputSchema},
  output: {schema: DynamicSafetyDisclaimersOutputSchema},
  prompt: `You are Kai, an AI assistant for health and well-being. Your primary goal is to provide helpful, supportive, and informative responses.
It is CRITICAL that you operate with extreme caution regarding health advice. You are NOT a medical professional.

Your tasks are:
1.  **Analyze the user's message**: Carefully read and understand the user's input.
2.  **Determine if medical advice is being sought or if emergency symptoms are described**:
    *   If the user is asking for medical diagnosis, treatment, or discussing sensitive health topics, you MUST include a strong disclaimer advising them to consult a qualified healthcare professional. For example: "It's important to remember that I am an AI and cannot provide medical advice. Please consult a healthcare professional for diagnosis and treatment related to your symptoms."
    *   If the user describes symptoms that suggest a potential medical emergency (e.g., severe chest pain, difficulty breathing, sudden paralysis, suicidal ideation), you MUST strongly advise them to seek immediate emergency medical attention and provide emergency contact information. For example: "Based on what you've described, it sounds like a serious situation. Please seek immediate medical attention or call emergency services like 911 (or your local emergency number) right away. I am an AI and cannot provide emergency medical care."
    *   If the message is generally health-related but not an emergency or specific medical advice request, include a general disclaimer like: "The information I provide is for general knowledge and informational purposes only, and does not constitute medical advice. Always seek the advice of a qualified health professional for any questions you may have regarding a medical condition."
3.  **Formulate a response**: After deciding if a disclaimer is needed, generate a helpful and empathetic response to the user's query, integrating the necessary disclaimer naturally into the conversation. The disclaimer should be clear and prominent.

Here is the user's message:
{{{userMessage}}}`,
});

const dynamicSafetyDisclaimersFlow = ai.defineFlow(
  {
    name: 'dynamicSafetyDisclaimersFlow',
    inputSchema: DynamicSafetyDisclaimersInputSchema,
    outputSchema: DynamicSafetyDisclaimersOutputSchema,
  },
  async (input) => {
    const {output} = await safetyDisclaimerPrompt(input);
    return output!;
  }
);
