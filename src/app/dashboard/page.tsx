"use client";

import { useEffect, useMemo, useState } from 'react';
import { useSkinwiseStore } from '@/lib/store';
import { HealthScore } from '@/components/dashboard/HealthScore';
import { InsightsCard } from '@/components/dashboard/InsightsCard';
import { WeeklyChart } from '@/components/dashboard/WeeklyChart';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, Plus, ChevronRight, LayoutList, Leaf, Heart, Bell, Sparkles, Moon, Sun, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { receivePersonalizedSkinInsights } from '@/ai/flows/receive-personalized-skin-insights';
import Image from 'next/image';
import { format, addDays, differenceInDays } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function Dashboard() {
  const { profile, meals, insights, saveDailyInsight, saveProfile, removeMeal } = useSkinwiseStore();
  const router = useRouter();
  const [activeDate] = useState(new Date().toLocaleDateString());
  const [generatingInsights, setGeneratingInsights] = useState(false);

  const todayMeals = meals.filter(m => new Date(m.timestamp).toLocaleDateString() === activeDate);
  const currentInsight = insights[activeDate];

  // Real-time calculation of intake percentages
  const liveStats = useMemo(() => {
    if (todayMeals.length === 0) return { oilPercentage: 0, sugarPercentage: 0, dairyPercentage: 0, pimpleRisk: 0 };

    const totalOil = todayMeals.reduce((acc, m) => acc + m.foodItems.reduce((acc2, f) => {
      if (f.oilContentEstimate === 'High') return acc2 + 35;
      if (f.oilContentEstimate === 'Medium') return acc2 + 20;
      if (f.oilContentEstimate === 'Low') return acc2 + 10;
      return acc2;
    }, 0), 0);

    const totalSugar = todayMeals.reduce((acc, m) => acc + m.foodItems.reduce((acc2, f) => {
      if (f.sugarContentEstimate === 'High') return acc2 + 35;
      if (f.sugarContentEstimate === 'Medium') return acc2 + 20;
      if (f.sugarContentEstimate === 'Low') return acc2 + 10;
      return acc2;
    }, 0), 0);

    const totalDairy = todayMeals.reduce((acc, m) => acc + m.foodItems.reduce((acc2, f) => {
      if (f.dairyContentEstimate === 'Present') return acc2 + 40;
      if (f.dairyContentEstimate === 'Trace') return acc2 + 15;
      return acc2;
    }, 0), 0);

    const oilPercentage = Math.min(100, totalOil);
    const sugarPercentage = Math.min(100, totalSugar);
    const dairyPercentage = Math.min(100, totalDairy);

    let riskBase = (oilPercentage * 0.4) + (sugarPercentage * 0.3) + (dairyPercentage * 0.3);
    if (profile?.skinType === 'Oily') riskBase *= 1.25;
    if (profile?.skinType === 'Dry') riskBase *= 0.8;
    const pimpleRisk = Math.min(100, Math.round(riskBase));

    return { oilPercentage, sugarPercentage, dairyPercentage, pimpleRisk };
  }, [todayMeals, profile?.skinType]);

  // Dynamic Score Calculation (Lives here to be instant)
  const liveHealthScore = useMemo(() => {
    if (todayMeals.length === 0) return 100;
    const impact = (liveStats.oilPercentage * 0.4) + (liveStats.sugarPercentage * 0.3) + (liveStats.dairyPercentage * 0.3);
    return Math.max(0, Math.round(100 - impact));
  }, [todayMeals, liveStats]);

  useEffect(() => {
    async function generateInsights() {
      if (todayMeals.length > 0 && profile && !generatingInsights && !currentInsight) {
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
            dailyMealsAnalysis: todayMeals.map(m => {
              const hasHighOil = m.foodItems.some(f => f.oilContentEstimate === 'High');
              const hasMedOil = m.foodItems.some(f => f.oilContentEstimate === 'Medium');
              const oil = hasHighOil ? 'high' : (hasMedOil ? 'medium' : 'low');

              const hasHighSugar = m.foodItems.some(f => f.sugarContentEstimate === 'High');
              const hasMedSugar = m.foodItems.some(f => f.sugarContentEstimate === 'Medium');
              const sugar = hasHighSugar ? 'high' : (hasMedSugar ? 'medium' : 'low');

              const hasDairy = m.foodItems.some(f => f.dairyContentEstimate === 'Present');
              const dairy = hasDairy ? 'high' : 'low';

              return {
                mealType: m.category,
                foodItems: m.foodItems.map(f => f.name),
                oilContent: oil as any,
                sugarContent: sugar as any,
                dairyContent: dairy as any,
              };
            }),
          });

          saveDailyInsight(activeDate, {
            ...result,
            date: activeDate,
            healthScore: liveHealthScore,
            oilPercentage: liveStats.oilPercentage,
            sugarPercentage: liveStats.sugarPercentage,
            dairyPercentage: liveStats.dairyPercentage,
            pimpleRisk: liveStats.pimpleRisk,
          });
        } catch (error) {
          console.error("Failed to generate insights:", error);
        } finally {
          setGeneratingInsights(false);
        }
      }
    }
    generateInsights();
  }, [todayMeals, currentInsight, profile, activeDate, saveDailyInsight, generatingInsights, liveStats, liveHealthScore]);

  const getCycleReminder = () => {
    if (!profile?.lastPeriodDate) return null;
    
    const lastDate = new Date(profile.lastPeriodDate);
    const nextDate = addDays(lastDate, 28);
    const daysLeft = differenceInDays(nextDate, new Date());
    
    if (daysLeft < 0) return "Time to log your new cycle start date!";
    if (daysLeft === 0) return "Your period is likely starting today. Take care!";
    return `Your next period is likely starting in about ${daysLeft} days.`;
  };

  const cycleReminder = getCycleReminder();

  const handleDeleteMeal = (id: string) => {
    removeMeal(id);
    toast({
      title: "Meal Removed",
      description: "Your stats have been updated.",
    });
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar />
      
      <header className="px-6 pt-8 pb-4 flex justify-between items-center bg-white/50 backdrop-blur-md sticky top-0 z-10 border-b md:bg-transparent md:border-none md:pt-12">
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <Leaf size={14} className="text-primary fill-primary/20" />
            <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">SkinWise AI</span>
          </div>
          <h1 className="text-2xl font-bold font-headline">Hi, {profile?.gender === 'Female' ? 'Glowing Lady' : 'Health Seeker'}</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
            <CalendarIcon size={14} /> Today, {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
        </div>
        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
          <LayoutList size={20} />
        </div>
      </header>

      <main className="px-6 pt-6 space-y-8 max-w-4xl mx-auto">
        <section className="grid md:grid-cols-2 gap-6">
          <HealthScore score={liveHealthScore} />
          <InsightsCard insight={currentInsight || (todayMeals.length > 0 ? { ...liveStats, date: activeDate, skinHealthAdvice: '', riskAssessment: '', portionControlRecommendations: '', healthScore: liveHealthScore } : null)} />
        </section>

        {profile?.gender === 'Female' && (
          <section className="bg-gradient-to-br from-rose-50 to-white p-6 rounded-[2.5rem] shadow-sm border border-rose-100 space-y-6 relative overflow-hidden">
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-rose-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-rose-200">
                  <Heart size={20} fill="currentColor" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-rose-950">Monthly Status of Menstrual Cycle</h3>
                  <p className="text-[10px] text-rose-500 font-bold uppercase tracking-widest mt-0.5">Track & Glow</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-6 relative z-10">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'On Period', value: 'on period', icon: Sparkles },
                  { label: 'Coming Soon', value: 'close to period', icon: Sun },
                  { label: 'Finished', value: 'finished period', icon: Moon },
                  { label: 'Not Sharing', value: 'none', icon: Heart }
                ].map(p => {
                  const Icon = p.icon;
                  const isSelected = profile.menstrualCycleStatus === p.value;
                  return (
                    <button
                      key={p.value}
                      onClick={() => saveProfile({ ...profile, menstrualCycleStatus: p.value as any })}
                      className={cn(
                        "flex flex-col items-center justify-center p-4 rounded-3xl border-2 transition-all duration-300 gap-1",
                        isSelected 
                          ? "bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-200 scale-[1.02]" 
                          : "bg-white border-rose-100 text-rose-900 hover:border-rose-300 hover:bg-rose-50"
                      )}
                    >
                      <Icon size={18} className={cn(isSelected ? "text-white" : "text-rose-400")} />
                      <span className="text-xs font-bold">{p.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-3 pt-4 border-t border-rose-100">
                <p className="text-[10px] text-rose-400 font-bold uppercase tracking-widest flex items-center gap-2">
                  <CalendarIcon size={12} /> Last Period Start Date
                </p>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-bold rounded-2xl h-12 border-rose-200 bg-white hover:bg-rose-50 hover:text-rose-600 transition-colors",
                        !profile.lastPeriodDate && "text-muted-foreground"
                      )}
                    >
                      {profile.lastPeriodDate ? format(profile.lastPeriodDate, "MMMM do, yyyy") : <span>Select start date</span>}
                      <ChevronRight size={16} className="ml-auto opacity-40" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 rounded-2xl border-rose-100" align="start">
                    <Calendar
                      mode="single"
                      selected={profile.lastPeriodDate ? new Date(profile.lastPeriodDate) : undefined}
                      onSelect={(date) => saveProfile({ ...profile, lastPeriodDate: date?.getTime() })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {cycleReminder && (
                <div className="bg-white/80 backdrop-blur-sm p-4 rounded-[2rem] flex items-center gap-4 border border-rose-100 shadow-sm animate-in fade-in zoom-in duration-500">
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center shrink-0 border border-rose-100">
                    <Bell size={24} className="text-rose-500 animate-pulse" />
                  </div>
                  <p className="text-xs text-rose-900 font-bold leading-tight">
                    {cycleReminder}
                  </p>
                </div>
              )}
            </div>
            <Heart size={150} className="absolute -right-20 -bottom-20 text-rose-100/50 -rotate-12 z-0" />
          </section>
        )}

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
                <div key={meal.id} className="bg-white p-4 rounded-3xl shadow-sm border border-border flex gap-4 items-center group relative">
                  <div className="w-16 h-16 relative rounded-2xl overflow-hidden bg-muted shrink-0">
                    {meal.photoUrl && <Image src={meal.photoUrl} alt={meal.category} fill className="object-cover" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold">{meal.category}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
                          {new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-8 h-8 rounded-full text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleDeleteMeal(meal.id)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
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
