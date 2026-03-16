'use server';
/**
 * @fileOverview A Genkit flow that analyzes an uploaded meal photo to identify food items and estimate their oil, sugar, and dairy content.
 *
 * - analyzeUploadedMeal - A function that handles the meal analysis process.
 * - AnalyzeUploadedMealInput - The input type for the analyzeUploadedMeal function.
 * - AnalyzeUploadedMealOutput - The return type for the analyzeUploadedMeal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUploadedMealInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a meal, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  mealCategory: z
    .enum(['Breakfast', 'Lunch', 'Dinner', 'Other'])
    .describe('The category of the meal.'),
});
export type AnalyzeUploadedMealInput = z.infer<typeof AnalyzeUploadedMealInputSchema>;

const AnalyzeUploadedMealOutputSchema = z.object({
  foodItems: z
    .array(
      z.object({
        name: z.string().describe('The name of the identified food item.'),
        oilContentEstimate: z
          .enum(['High', 'Medium', 'Low', 'Negligible'])
          .describe('Estimated oil content (High, Medium, Low, or Negligible).'),
        sugarContentEstimate: z
          .enum(['High', 'Medium', 'Low', 'Negligible'])
          .describe('Estimated sugar content (High, Medium, Low, or Negligible).'),
        dairyContentEstimate: z
          .enum(['Present', 'Absent', 'Trace'])
          .describe('Estimated dairy content (Present, Absent, or Trace).'),
      })
    )
    .describe('A list of identified food items and their estimated content.'),
  analysisSummary: z.string().describe('A summary of the meal analysis.'),
});
export type AnalyzeUploadedMealOutput = z.infer<typeof AnalyzeUploadedMealOutputSchema>;

export async function analyzeUploadedMeal(input: AnalyzeUploadedMealInput): Promise<AnalyzeUploadedMealOutput> {
  return analyzeUploadedMealFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeUploadedMealPrompt',
  input: { schema: AnalyzeUploadedMealInputSchema },
  output: { schema: AnalyzeUploadedMealOutputSchema },
  prompt: `You are an expert nutritionist and AI assistant specialized in analyzing meal photos for their impact on skin health.

Analyze the provided meal photo. Identify all distinct food items present in the image. For each food item, estimate its oil content, sugar content, and dairy content using the following categories:

For oil content: 'High', 'Medium', 'Low', 'Negligible'.
For sugar content: 'High', 'Medium', 'Low', 'Negligible'.
For dairy content: 'Present', 'Absent', 'Trace'.

After analyzing the individual items, provide a general analysis summary for the entire meal, considering its potential impact on skin health based on the estimated content.

Meal Category: {{{mealCategory}}}
Photo: {{media url=photoDataUri}}

Output your response as a JSON object strictly adhering to the AnalyzeUploadedMealOutputSchema. Ensure all fields are populated correctly.`,
  model: 'googleai/gemini-2.5-flash-image',
  config: {
    responseModalities: ['TEXT'],
  },
});

const analyzeUploadedMealFlow = ai.defineFlow(
  {
    name: 'analyzeUploadedMealFlow',
    inputSchema: AnalyzeUploadedMealInputSchema,
    outputSchema: AnalyzeUploadedMealOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
