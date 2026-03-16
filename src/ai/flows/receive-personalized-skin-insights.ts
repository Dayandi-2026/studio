'use server';
/**
 * @fileOverview A Genkit flow that provides personalized AI-driven skin health advice,
 * risk assessments, and portion control recommendations based on user profile and daily meal analysis.
 *
 * - receivePersonalizedSkinInsights - A function that handles the personalized skin insights process.
 * - ReceivePersonalizedSkinInsightsInput - The input type for the receivePersonalizedSkinInsights function.
 * - ReceivePersonalizedSkinInsightsOutput - The return type for the receivePersonalizedSkinInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const UserProfileSchema = z.object({
  age: z.number().int().min(1).describe('The age of the user.'),
  weight: z.number().min(1).describe('The weight of the user in kg.'),
  skinType: z.enum(['Oily', 'Dry', 'Combination', 'Normal']).describe('The skin type of the user.'),
  healthIssues: z.array(z.string()).describe('A list of existing health issues for the user (e.g., Acne, Pimples, Allergies, Chronic diseases).'),
  menstrualCycleStatus: z.enum(['on period', 'close to period', 'finished period']).optional().describe('The current menstrual cycle status for female users.'),
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

const MealAnalysisItemSchema = z.object({
  mealType: z.enum(['Breakfast', 'Lunch', 'Dinner', 'Other']).describe('The type of meal.'),
  foodItems: z.array(z.string()).describe('A list of identified food items in the meal.'),
  oilContent: z.enum(['high', 'medium', 'low', 'unknown']).describe('Estimated oil content of the meal.'),
  sugarContent: z.enum(['high', 'medium', 'low', 'unknown']).describe('Estimated sugar content of the meal.'),
  dairyContent: z.enum(['high', 'medium', 'low', 'unknown']).describe('Estimated dairy content of the meal.'),
});
export type MealAnalysisItem = z.infer<typeof MealAnalysisItemSchema>;

const ReceivePersonalizedSkinInsightsInputSchema = z.object({
  userProfile: UserProfileSchema,
  dailyMealsAnalysis: z.array(MealAnalysisItemSchema).describe('An array of analyzed meals consumed throughout the day.'),
});
export type ReceivePersonalizedSkinInsightsInput = z.infer<typeof ReceivePersonalizedSkinInsightsInputSchema>;

// Output Schema
const ReceivePersonalizedSkinInsightsOutputSchema = z.object({
  skinHealthAdvice: z.string().describe('Personalized, AI-driven skin health advice based on the user\'s profile and food intake.'),
  riskAssessment: z.string().describe('Potential risk assessment related to skin health (e.g., "If you eat one more oily food today, you might get a pimple tomorrow").'),
  portionControlRecommendations: z.string().describe('Practical portion control recommendations for the consumed food items (e.g., "Eat 2 slices of this Pizza today to stay safe").'),
});
export type ReceivePersonalizedSkinInsightsOutput = z.infer<typeof ReceivePersonalizedSkinInsightsOutputSchema>;

export async function receivePersonalizedSkinInsights(input: ReceivePersonalizedSkinInsightsInput): Promise<ReceivePersonalizedSkinInsightsOutput> {
  return receivePersonalizedSkinInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedSkinInsightsPrompt',
  input: {schema: ReceivePersonalizedSkinInsightsInputSchema},
  output: {schema: ReceivePersonalizedSkinInsightsOutputSchema},
  prompt: `You are an expert dermatologist and nutritionist specializing in skin health.
Your task is to provide personalized skin health advice, risk assessments, and portion control recommendations based on a user's profile and their daily food consumption.

Here is the user's profile:
- Age: {{{userProfile.age}}}
- Weight: {{{userProfile.weight}}} kg
- Skin Type: {{{userProfile.skinType}}}
- Existing Health Issues: {{#if userProfile.healthIssues}}{{#each userProfile.healthIssues}}- {{{this}}}{{/each}}{{else}}None{{/if}}
{{#if userProfile.menstrualCycleStatus}}- Menstrual Cycle Status: {{{userProfile.menstrualCycleStatus}}}{{/if}}

Here is a summary of the user's daily meal analysis:
{{#if dailyMealsAnalysis}}
  {{#each dailyMealsAnalysis}}
    - Meal Type: {{{mealType}}}
    - Food Items: {{#each foodItems}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
    - Estimated Oil Content: {{{oilContent}}}
    - Estimated Sugar Content: {{{sugarContent}}}
    - Estimated Dairy Content: {{{dairyContent}}}

  {{/each}}
{{else}}
  No meals analyzed for today.
{{/if}}

Based on the provided information, generate the following:

1.  **Skin Health Advice**: Provide personalized, AI-driven skin health advice. Consider the user's skin type, existing health issues, and the impact of the analyzed food items.
2.  **Risk Assessment**: Offer potential risk assessments related to skin health due to their food intake today. For example, 'If you eat one more oily food today, you might get a pimple tomorrow' or 'Your sugar intake is high, which could exacerbate acne.'
3.  **Portion Control Recommendations**: Give practical portion control recommendations for the consumed food items to maintain healthy skin. For example, 'Limit your pizza intake to 2 slices next time' or 'Try to balance high-sugar meals with more fiber.'

Ensure your response is comprehensive, empathetic, and actionable. Focus on clear, concise, and helpful advice.
`,
});

const receivePersonalizedSkinInsightsFlow = ai.defineFlow(
  {
    name: 'receivePersonalizedSkinInsightsFlow',
    inputSchema: ReceivePersonalizedSkinInsightsInputSchema,
    outputSchema: ReceivePersonalizedSkinInsightsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
