"use client";

import { useSkinwiseStore } from '@/lib/store';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent } from '@/components/ui/card';
import { History as HistoryIcon, Calendar as CalendarIcon, Droplets, Utensils, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

export default function HistoryPage() {
  const { meals, removeMeal } = useSkinwiseStore();

  // Group meals by day
  const groupedMeals = meals.reduce((acc, meal) => {
    const date = new Date(meal.timestamp).toLocaleDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(meal);
    return acc;
  }, {} as Record<string, typeof meals>);

  const dates = Object.keys(groupedMeals).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  const handleDeleteMeal = (id: string) => {
    removeMeal(id);
    toast({
      title: "Meal Removed",
      description: "Entry deleted from history.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <header className="px-6 pt-12 pb-6 flex justify-between items-center bg-white/50 backdrop-blur-md sticky top-0 z-10 border-b md:bg-transparent md:border-none">
        <div>
          <h1 className="text-2xl font-bold font-headline">Meal History</h1>
          <p className="text-sm text-muted-foreground">Tracking your journey to clear skin.</p>
        </div>
        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
          <HistoryIcon size={20} />
        </div>
      </header>

      <main className="px-6 pt-6 space-y-10 max-w-2xl mx-auto pb-24">
        {dates.length === 0 ? (
          <div className="text-center py-20 opacity-40">
            <Utensils size={64} className="mx-auto mb-4" />
            <p>No logged meals yet.</p>
          </div>
        ) : (
          dates.map(date => (
            <div key={date} className="space-y-4">
              <div className="flex items-center gap-2 sticky top-20 bg-background/80 backdrop-blur p-2 -mx-2 z-[5] rounded-lg">
                <CalendarIcon size={16} className="text-primary" />
                <h3 className="font-bold text-lg">{date === new Date().toLocaleDateString() ? "Today" : date}</h3>
              </div>
              
              <div className="grid gap-4">
                {groupedMeals[date].map(meal => (
                  <Card key={meal.id} className="border-none shadow-sm bg-white rounded-3xl overflow-hidden group relative">
                    <CardContent className="p-0 flex items-center gap-4">
                      <div className="w-24 h-24 relative bg-muted shrink-0">
                        {meal.photoUrl && <Image src={meal.photoUrl} alt={meal.category} fill className="object-cover" />}
                      </div>
                      <div className="pr-4 py-2 flex-1">
                        <div className="flex justify-between items-start">
                          <h4 className="font-bold">{meal.category}</h4>
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="w-8 h-8 rounded-full text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => handleDeleteMeal(meal.id)}
                            >
                              <Trash2 size={12} />
                            </Button>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {meal.foodItems.map(f => f.name).join(', ')}
                        </p>
                        <div className="flex gap-2 mt-2">
                           {meal.foodItems.some(f => f.oilContentEstimate === 'High') && <Droplets size={14} className="text-amber-500" />}
                           {meal.foodItems.some(f => f.sugarContentEstimate === 'High') && <span className="text-[10px] bg-rose-50 text-rose-500 px-1.5 rounded">High Sugar</span>}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  );
}
