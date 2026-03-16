"use client";

import { useEffect, useState } from 'react';
import type { UserProfileData, MealLog, DailyInsight } from './types';

const STORAGE_KEYS = {
  PROFILE: 'skinwise_profile',
  MEALS: 'skinwise_meals',
  INSIGHTS: 'skinwise_insights',
};

export function useSkinwiseStore() {
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [insights, setInsights] = useState<Record<string, DailyInsight>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
    const storedMeals = localStorage.getItem(STORAGE_KEYS.MEALS);
    const storedInsights = localStorage.getItem(STORAGE_KEYS.INSIGHTS);

    if (storedProfile) setProfile(JSON.parse(storedProfile));
    if (storedMeals) setMeals(JSON.parse(storedMeals));
    if (storedInsights) setInsights(JSON.parse(storedInsights));
    
    setLoading(false);
  }, []);

  const saveProfile = (data: UserProfileData) => {
    setProfile(data);
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(data));
  };

  const addMeal = (meal: MealLog) => {
    const updated = [meal, ...meals];
    setMeals(updated);
    localStorage.setItem(STORAGE_KEYS.MEALS, JSON.stringify(updated));
  };

  const removeMeal = (id: string) => {
    const updated = meals.filter(m => m.id !== id);
    setMeals(updated);
    localStorage.setItem(STORAGE_KEYS.MEALS, JSON.stringify(updated));
    
    // Clear the insight for the day of the deleted meal so it can be recalculated if needed
    // This is optional but ensures the AI advice matches the remaining meals
    const mealToRemove = meals.find(m => m.id === id);
    if (mealToRemove) {
      const dateKey = new Date(mealToRemove.timestamp).toLocaleDateString();
      const updatedInsights = { ...insights };
      delete updatedInsights[dateKey];
      setInsights(updatedInsights);
      localStorage.setItem(STORAGE_KEYS.INSIGHTS, JSON.stringify(updatedInsights));
    }
  };

  const saveDailyInsight = (date: string, insight: DailyInsight) => {
    const updated = { ...insights, [date]: insight };
    setInsights(updated);
    localStorage.setItem(STORAGE_KEYS.INSIGHTS, JSON.stringify(updated));
  };

  return {
    profile,
    meals,
    insights,
    loading,
    saveProfile,
    addMeal,
    removeMeal,
    saveDailyInsight,
  };
}
