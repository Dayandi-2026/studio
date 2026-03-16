export type SkinType = 'Oily' | 'Dry' | 'Combination' | 'Normal';
export type HealthIssue = 'Acne' | 'Pimples' | 'Allergies' | 'Chronic diseases';
export type MenstrualStatus = 'on period' | 'close to period' | 'finished period' | 'none';

export interface UserProfileData {
  age: number;
  weight: number;
  skinType: SkinType;
  healthIssues: HealthIssue[];
  gender: 'Male' | 'Female' | 'Other';
  menstrualCycleStatus?: MenstrualStatus;
  lastPeriodDate?: number;
  isOnboarded: boolean;
}

export interface MealLog {
  id: string;
  timestamp: number;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Other';
  photoUrl?: string;
  foodItems: {
    name: string;
    oilContentEstimate: string;
    sugarContentEstimate: string;
    dairyContentEstimate: string;
  }[];
  analysisSummary: string;
}

export interface DailyInsight {
  date: string;
  skinHealthAdvice: string;
  riskAssessment: string;
  portionControlRecommendations: string;
  healthScore: number;
  oilPercentage?: number;
  sugarPercentage?: number;
  dairyPercentage?: number;
  pimpleRisk?: number;
}
