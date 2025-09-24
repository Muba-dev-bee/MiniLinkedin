'use server';

/**
 * @fileOverview Suggests a user profile picture based on the user's name and email.
 *
 * - suggestProfilePicture - A function that handles the profile picture suggestion process.
 * - SuggestProfilePictureInput - The input type for the suggestProfilePicture function.
 * - SuggestProfilePictureOutput - The return type for the suggestProfilePicture function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestProfilePictureInputSchema = z.object({
  name: z.string().describe("The user's name."),
  email: z.string().email().describe("The user's email address."),
});
export type SuggestProfilePictureInput = z.infer<typeof SuggestProfilePictureInputSchema>;

const SuggestProfilePictureOutputSchema = z.object({
  pictureDataUri: z.string().optional().describe('A suggested profile picture as a data URI.'),
  reasoning: z.string().describe('The reasoning behind the suggestion or lack thereof.'),
});
export type SuggestProfilePictureOutput = z.infer<typeof SuggestProfilePictureOutputSchema>;

const EmailTopicSchema = z.object({
  topic: z.string().describe('The primary topic of the email address.'),
  isAppropriate: z.boolean().describe('Whether the topic is appropriate for generating a profile picture.'),
  confidence: z.number().describe('The confidence level (0-1) that the topic is appropriate.'),
});

export async function suggestProfilePicture(
  input: SuggestProfilePictureInput
): Promise<SuggestProfilePictureOutput> {
  return suggestProfilePictureFlow(input);
}

const checkEmailTopic = ai.defineTool({
  name: 'checkEmailTopic',
  description: 'Checks the email address to determine the likely topic and if it is appropriate for generating a profile picture.',
  inputSchema: z.object({
    email: z.string().email().describe('The email address to check.'),
  }),
  outputSchema: EmailTopicSchema,
},
async (input) => {
  // Dummy implementation for demonstration purposes.
  // In a real application, this would use an external API or LLM to determine the topic.
  const email = input.email;
  let topic = 'general';
  let isAppropriate = true;
  let confidence = 0.8;

  if (email.includes('sports')) {
    topic = 'sports';
  } else if (email.includes('finance')) {
    topic = 'finance';
  }

  if (email.includes('adult')) {
    isAppropriate = false;
    confidence = 0.9;
  }

  return { topic, isAppropriate, confidence };
});

const profilePicturePrompt = ai.definePrompt({
  name: 'profilePicturePrompt',
  input: {schema: SuggestProfilePictureInputSchema},
  output: {schema: z.string()},
  prompt: `Based on the name "{{{name}}}", generate a professional profile picture. Return only the picture data URI.`, 
});

const suggestProfilePictureFlow = ai.defineFlow(
  {
    name: 'suggestProfilePictureFlow',
    inputSchema: SuggestProfilePictureInputSchema,
    outputSchema: SuggestProfilePictureOutputSchema,
  },
  async input => {
    const topicCheck = await checkEmailTopic({ email: input.email });

    if (!topicCheck.isAppropriate || topicCheck.confidence < 0.7) {
      return {
        pictureDataUri: undefined,
        reasoning: `Skipping profile picture generation due to inappropriate email topic: ${topicCheck.topic}.`,
      };
    }

    try {
      const {output: pictureDataUri} = await profilePicturePrompt(input);

      return {
        pictureDataUri: pictureDataUri,
        reasoning: `Generated profile picture based on name: ${input.name}.`,
      };
    } catch (error: any) {
      console.error('Error generating profile picture:', error);
      return {
        pictureDataUri: undefined,
        reasoning: `Failed to generate profile picture: ${error.message || 'Unknown error'}.`,
      };
    }
  }
);
