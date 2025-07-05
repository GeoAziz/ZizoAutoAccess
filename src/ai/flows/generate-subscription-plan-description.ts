'use server';
/**
 * @fileOverview AI agent to generate subscription plan descriptions.
 *
 * - generateSubscriptionPlanDescription - A function that generates a description for a subscription plan.
 * - GenerateSubscriptionPlanDescriptionInput - The input type for the generateSubscriptionPlanDescription function.
 * - GenerateSubscriptionPlanDescriptionOutput - The return type for the generateSubscriptionPlanDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSubscriptionPlanDescriptionInputSchema = z.object({
  planName: z.string().describe('The name of the subscription plan.'),
  features: z.array(z.string()).describe('A list of features included in the subscription plan.'),
  targetAudience: z.string().describe('The target audience for this subscription plan.'),
  planLengthMonths: z.number().describe('How many months the plan lasts.'),
});
export type GenerateSubscriptionPlanDescriptionInput = z.infer<typeof GenerateSubscriptionPlanDescriptionInputSchema>;

const GenerateSubscriptionPlanDescriptionOutputSchema = z.object({
  description: z.string().describe('A compelling description of the subscription plan.'),
});
export type GenerateSubscriptionPlanDescriptionOutput = z.infer<typeof GenerateSubscriptionPlanDescriptionOutputSchema>;

export async function generateSubscriptionPlanDescription(
  input: GenerateSubscriptionPlanDescriptionInput
): Promise<GenerateSubscriptionPlanDescriptionOutput> {
  return generateSubscriptionPlanDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSubscriptionPlanDescriptionPrompt',
  input: {schema: GenerateSubscriptionPlanDescriptionInputSchema},
  output: {schema: GenerateSubscriptionPlanDescriptionOutputSchema},
  prompt: `You are an expert marketing copywriter specializing in creating compelling subscription plan descriptions.

  Based on the plan's features, target audience, and length, generate a description that will attract potential subscribers.

  Plan Name: {{planName}}
  Features: {{#each features}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  Target Audience: {{targetAudience}}
  Plan Length: {{planLengthMonths}} months

  Description:`,
});

const generateSubscriptionPlanDescriptionFlow = ai.defineFlow(
  {
    name: 'generateSubscriptionPlanDescriptionFlow',
    inputSchema: GenerateSubscriptionPlanDescriptionInputSchema,
    outputSchema: GenerateSubscriptionPlanDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
