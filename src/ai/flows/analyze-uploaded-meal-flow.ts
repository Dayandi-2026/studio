'use server';
/**
 * @fileOverview A Genkit flow that analyzes an uploaded meal photo to identify food items and estimate their oil, sugar, and dairy content with a focus on skin triggers.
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
        ingredientsDetected: z.array(z.string()).describe('Specific ingredients detected or suspected (e.g., "heavy cream", "canola oil", "butter").'),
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
  analysisSummary: z.string().describe('A very brief, punchy summary of the meal analysis (max 2 sentences).'),
  portionRecommendation: z.string().describe('A specific, actionable portion recommendation to minimize pimple risk (e.g., "Limit to 1 small slice and pair with greens").'),
});
export type AnalyzeUploadedMealOutput = z.infer<typeof AnalyzeUploadedMealOutputSchema>;

export async function analyzeUploadedMeal(input: AnalyzeUploadedMealInput): Promise<AnalyzeUploadedMealOutput> {
  return analyzeUploadedMealFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeUploadedMealPrompt',
  input: { schema: AnalyzeUploadedMealInputSchema },
  output: { schema: AnalyzeUploadedMealOutputSchema },
  prompt: `You are the Lead Nutritionist for SkinWise AI, an expert specialized in identifying inflammatory triggers in food that cause acne and breakouts.

Your task is to analyze the provided meal photo with extreme detail. Be "pessimistic" and look for hidden ingredients.

For each food item identified, first list the likely ingredients you detect visually. Then, determine:
- **Oil Content**: Look for glistening surfaces, deep-fried textures, or oily dressings.
- **Sugar Content**: Look for glazes, sweet sauces, desserts, or colored beverages.
- **Dairy Content**: Look for cheese, cream, milk, or butter.

Meal Category: {{{mealCategory}}}
Photo: {{media url=photoDataUri}}

Provide:
1. A very brief and punchy 'analysisSummary' that warns about specific ingredients known to spike IGF-1 levels (like dairy and high-glycemic sugars).
2. A 'portionRecommendation' which is a specific quantity that allows the user to enjoy the food while staying below the inflammatory threshold for a person with acne-prone skin.`,
  model: 'googleai/gemini-2.5-flash',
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
