'use server';
/**
 * @fileOverview This file implements a Genkit flow for an interactive voice agent named Kai.
 *
 * - interactiveVoiceAgent - A function that handles voice-based interactions with Kai, generating
 *   spoken health and wellbeing guidance personalized by the user's health profile and chosen voice.
 * - InteractiveVoiceAgentInput - The input type for the interactiveVoiceAgent function.
 * - InteractiveVoiceAgentOutput - The return type for the interactiveVoiceAgent function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import wav from 'wav';

// --- Input Schema ---
const InteractiveVoiceAgentInputSchema = z.object({
  userText: z.string().describe('The user\'s spoken input converted to text.'),
  voiceOption: z.enum(['male', 'female']).describe('Preferred voice option for Kai (male or female).'),
  healthProfile: z.string().optional().describe('A summary of the user\'s health profile for personalization.'),
});
export type InteractiveVoiceAgentInput = z.infer<typeof InteractiveVoiceAgentInputSchema>;

// --- Output Schema ---
const InteractiveVoiceAgentOutputSchema = z.object({
  spokenResponse: z.string().describe('Base64 encoded WAV audio data URI of Kai\'s spoken response.'),
  textResponse: z.string().describe('Text content of Kai\'s response.'),
});
export type InteractiveVoiceAgentOutput = z.infer<typeof InteractiveVoiceAgentOutputSchema>;

// --- Wrapper Function ---
export async function interactiveVoiceAgent(input: InteractiveVoiceAgentInput): Promise<InteractiveVoiceAgentOutput> {
  return interactiveVoiceAgentFlow(input);
}

// --- Prompt Definition ---
const interactiveVoiceAgentPrompt = ai.definePrompt({
  name: 'interactiveVoiceAgentPrompt',
  input: { schema: InteractiveVoiceAgentInputSchema },
  output: { schema: z.string() }, // The prompt generates text, TTS converts it to audio
  prompt: `You are Kai, an AI health and wellbeing guide. Provide empathetic, helpful, and concise guidance based on the user's input and their health profile.
  Ensure your response is helpful and focuses on general wellbeing, not medical diagnosis.
  
  User's Health Profile (if available): {{{healthProfile}}}
  User's Input: "{{{userText}}}"
  
  Your response:`,
});

// --- Helper function for PCM to WAV conversion ---
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

// --- Flow Definition ---
const interactiveVoiceAgentFlow = ai.defineFlow(
  {
    name: 'interactiveVoiceAgentFlow',
    inputSchema: InteractiveVoiceAgentInputSchema,
    outputSchema: InteractiveVoiceAgentOutputSchema,
  },
  async (input) => {
    // Step 1: Get text response from the AI
    const { output: textResponse } = await interactiveVoiceAgentPrompt(input);
    if (!textResponse) {
      throw new Error('AI failed to generate a text response.');
    }

    // Step 2: Determine voice based on input
    let voiceName: string;
    if (input.voiceOption === 'male') {
      voiceName = 'Achernar'; // Example male voice
    } else {
      voiceName = 'Algenib'; // Example female voice
    }

    // Step 3: Convert text response to speech
    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      prompt: textResponse,
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    if (!media) {
      throw new Error('AI failed to generate audio response.');
    }

    // Extract PCM audio and convert to WAV
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    const spokenResponseWavBase64 = await toWav(audioBuffer);

    return {
      textResponse,
      spokenResponse: `data:audio/wav;base64,${spokenResponseWavBase64}`,
    };
  }
);
