'use server';
/**
 * @fileOverview This file provides a Genkit flow to generate a concise, AI-powered summary of a user's health indicators,
 * potential areas of focus, and an overview of their wellbeing and mental condition based on assessment responses.
 *
 * - assessmentSummaryGenerator - A function that triggers the AI flow to generate the health summary.
 * - AssessmentSummaryGeneratorInput - The input type for the assessmentSummaryGenerator function.
 * - AssessmentSummaryGeneratorOutput - The return type for the assessmentSummaryGenerator function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AssessmentSummaryGeneratorInputSchema = z.object({
  assessmentResponses: z
    .string()
    .describe(
      'A detailed string containing the user\'s responses from the comprehensive health and wellbeing assessment.'
    ),
  additionalHealthInfo: z
    .string()
    .optional()
    .describe(
      'Any additional relevant health information or notes that should be considered for the summary.'
    ),
});
export type AssessmentSummaryGeneratorInput = z.infer<
  typeof AssessmentSummaryGeneratorInputSchema
>;

const AssessmentSummaryGeneratorOutputSchema = z.object({
  keyHealthIndicators: z
    .string()
    .describe(
      'A concise summary of the most important health indicators identified from the assessment.'
    ),
  potentialAreasOfFocus: z
    .string()
    .describe(
      'A list of potential areas where the user might need to focus or make improvements.'
    ),
  wellbeingAndMentalConditionOverview: z
    .string()
    .describe(
      'An overview of the user\'s overall wellbeing and mental condition based on their responses.'
    ),
});
export type AssessmentSummaryGeneratorOutput = z.infer<
  typeof AssessmentSummaryGeneratorOutputSchema
>;

export async function assessmentSummaryGenerator(
  input: AssessmentSummaryGeneratorInput
): Promise<AssessmentSummaryGeneratorOutput> {
  return assessmentSummaryGeneratorFlow(input);
}

const assessmentSummaryGeneratorPrompt = ai.definePrompt({
  name: 'assessmentSummaryGeneratorPrompt',
  input: { schema: AssessmentSummaryGeneratorInputSchema },
  output: { schema: AssessmentSummaryGeneratorOutputSchema },
  prompt: `You are Kai, an AI assistant specializing in health and wellbeing. Your task is to analyze detailed assessment responses and provide a concise, insightful summary for the user.

Based on the following assessment responses and any additional health information, generate a summary that includes:
1. Key Health Indicators: Identify and summarize the most important health metrics or findings.
2. Potential Areas of Focus: Suggest areas where the user might need to pay more attention or make changes.
3. Wellbeing and Mental Condition Overview: Provide an overview of the user's overall mental and emotional state.

Present the summary in a structured JSON format as described by the output schema.

Assessment Responses:
{{{assessmentResponses}}}

{{#if additionalHealthInfo}}
Additional Health Information:
{{{additionalHealthInfo}}}
{{/if}}`,
});

const assessmentSummaryGeneratorFlow = ai.defineFlow(
  {
    name: 'assessmentSummaryGeneratorFlow',
    inputSchema: AssessmentSummaryGeneratorInputSchema,
    outputSchema: AssessmentSummaryGeneratorOutputSchema,
  },
  async (input) => {
    const { output } = await assessmentSummaryGeneratorPrompt(input);
    return output!;
  }
);
