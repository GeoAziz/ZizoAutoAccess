// Summarizes access logs using AI to identify unusual activity or trends in user access patterns.
'use server';

/**
 * @fileOverview Summarizes access logs using AI.
 *
 * - summarizeAccessLogs - A function that handles the summarization of access logs.
 * - SummarizeAccessLogsInput - The input type for the summarizeAccessLogs function.
 * - SummarizeAccessLogsOutput - The return type for the summarizeAccessLogs function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeAccessLogsInputSchema = z.object({
  logs: z.string().describe('The access logs to summarize.'),
});
export type SummarizeAccessLogsInput = z.infer<typeof SummarizeAccessLogsInputSchema>;

const SummarizeAccessLogsOutputSchema = z.object({
  summary: z.string().describe('A summary of the access logs.'),
  anomalies: z.string().describe('Any anomalies or unusual activity detected in the logs.'),
});
export type SummarizeAccessLogsOutput = z.infer<typeof SummarizeAccessLogsOutputSchema>;

export async function summarizeAccessLogs(input: SummarizeAccessLogsInput): Promise<SummarizeAccessLogsOutput> {
  return summarizeAccessLogsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeAccessLogsPrompt',
  input: {schema: SummarizeAccessLogsInputSchema},
  output: {schema: SummarizeAccessLogsOutputSchema},
  prompt: `You are an expert security analyst specializing in identifying unusual activity in access logs.

You will use these logs to create a summary of the access patterns, and identify any anomalies or unusual activity. If there are no anomalies detected respond with "No anomalies detected".

Access Logs:
{{logs}}`,
});

const summarizeAccessLogsFlow = ai.defineFlow(
  {
    name: 'summarizeAccessLogsFlow',
    inputSchema: SummarizeAccessLogsInputSchema,
    outputSchema: SummarizeAccessLogsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
