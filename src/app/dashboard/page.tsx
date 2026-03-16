"use client";

import { useEffect, useState } from 'react';
import { useSkinwiseStore } from '@/lib/store';
import { HealthScore } from '@/components/dashboard/HealthScore';
import { InsightsCard } from '@/components/dashboard/InsightsCard';
import { WeeklyChart } from '@/components/dashboard/WeeklyChart';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Calendar, Plus, ChevronRight, LayoutList, Leaf, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { receivePersonalizedSkinInsights } from '@/ai/flows/receive-personalized-skin-insights';
import type { DailyInsight } from '@/lib/types';
import Image from 'next/image';

export default function Dashboard() {
  const { profile, meals, insights, saveDailyInsight, saveProfile } = useSkinwiseStore();
  const router = useRouter();
  const [activeDate] = useState(new Date().toLocaleDateString());
  const [generatingInsights, setGeneratingInsights] = useState(false);

  const todayMeals = meals.filter(m => new Date(m.timestamp).toLocaleDateString() === activeDate);
  const currentInsight = insights[activeDate];

  useEffect(() => {
    async function generateInsights() {
      if (todayMeals.length > 0 && !currentInsight && profile && !generatingInsights) {
        setGeneratingInsights(true);
        try {
          const result = await receivePersonalizedSkinInsights({
            userProfile: {
              age: profile.age,
              weight: profile.weight,
              skinType: profile.skinType,
              healthIssues: profile.healthIssues,
              menstrualCycleStatus: profile.menstrualCycleStatus === 'none' ? undefined : (profile.menstrualCycleStatus as any),
            },
            dailyMealsAnalysis: todayMeals.map(m => ({
              mealType: m.category,
              foodItems: m.foodItems.map(f => f.name),
              oilContent: 'unknown' as any,
              sugarContent: 'unknown' as any,
              dairyContent: 'unknown' as any,
            })),
          });

          const baseScore = 85;
          const mealPenalty = todayMeals.length * 2;
          const finalScore = Math.max(0, Math.min(100, baseScore - mealPenalty));

          saveDailyInsight(activeDate, {
            ...result,
            date: activeDate,
            healthScore: finalScore,
          });
        } catch (error) {
          console.error("Failed to generate insights:", error);
        } finally {
          setGeneratingInsights(false);
        }
      }
    }
    generateInsights();
  }, [todayMeals, currentInsight, profile, activeDate, saveDailyInsight, generatingInsights]);

  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar />
      
      <header className="px-6 pt-8 pb-4 flex justify-between items-center bg-white/50 backdrop-blur-md sticky top-0 z-10 border-b md:bg-transparent md:border-none md:pt-12">
        <div>
          <h1 className="text-2xl font-bold font-headline">Hi, {profile?.gender === 'Female' ? 'Glowing Lady' : 'Health Seeker'}</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
            <Calendar size={14} /> Today, {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
        </div>
        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
          <LayoutList size={20} />
        </div>
      </header>

      <main className="px-6 pt-6 space-y-8 max-w-4xl mx-auto">
        {profile?.gender === 'Female' && (
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-border">
            <div className="flex items-center gap-2 mb-4">
              <Heart className="text-rose-500" size={18} />
              <h3 className="text-sm font-semibold">Current Cycle Phase (Optional)</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'On Period', value: 'on period' },
                { label: 'Coming Soon', value: 'close to period' },
                { label: 'Finished', value: 'finished period' },
                { label: 'Prefer not to say', value: 'none' }
              ].map(p => (
                <Button
                  key={p.value}
                  variant={profile.menstrualCycleStatus === p.value ? 'default' : 'outline'}
                  className="rounded-full h-9 px-4 text-xs transition-all"
                  onClick={() => saveProfile({ ...profile, menstrualCycleStatus: p.value as any })}
                >
                  {p.label}
                </Button>
              ))}
            </div>
          </section>
        )}

        <section className="grid md:grid-cols-2 gap-6">
          <HealthScore score={currentInsight?.healthScore || 100} />
          <InsightsCard insight={currentInsight || null} />
        </section>

        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Daily Meals</h2>
            <Button variant="ghost" className="text-primary hover:bg-primary/5 p-0 h-auto" onClick={() => router.push('/history')}>
              History <ChevronRight size={16} />
            </Button>
          </div>
          
          <div className="grid gap-3">
            {todayMeals.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-dashed text-center flex flex-col items-center">
                <p className="text-muted-foreground mb-4">You haven't logged any meals today.</p>
                <Button className="rounded-full gap-2" onClick={() => router.push('/meals/new')}>
                  <Plus size={18} /> Add First Meal
                </Button>
              </div>
            ) : (
              todayMeals.map((meal) => (
                <div key={meal.id} className="bg-white p-4 rounded-3xl shadow-sm border border-border flex gap-4 items-center">
                  <div className="w-16 h-16 relative rounded-2xl overflow-hidden bg-muted shrink-0">
                    {meal.photoUrl && <Image src={meal.photoUrl} alt={meal.category} fill className="object-cover" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold">{meal.category}</h4>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
                        {new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {meal.foodItems.map(f => f.name).join(', ')}
                    </p>
                  </div>
                </div>
              ))
            )}
            
            {todayMeals.length > 0 && (
              <Button 
                variant="outline" 
                className="w-full h-14 rounded-3xl border-2 border-primary/20 text-primary gap-2 bg-white"
                onClick={() => router.push('/meals/new')}
              >
                <Plus size={20} /> Log Next Meal
              </Button>
            )}
          </div>
        </section>

        <WeeklyChart />

        <section className="pb-8">
          <div className="bg-primary p-6 rounded-3xl text-white relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-lg font-bold mb-1">Glow Up Tip of the Day</h3>
              <p className="text-sm opacity-90 leading-relaxed">
                Drinking warm water with lemon in the morning helps detoxify your liver, which leads to clearer, brighter skin.
              </p>
            </div>
            <Leaf size={100} className="absolute -right-10 -bottom-10 opacity-10 rotate-12" />
          </div>
        </section>
      </main>
    </div>
  );
}