"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSkinwiseStore } from '@/lib/store';
import { MealCapture } from '@/components/meal/MealCapture';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Check, AlertCircle, Scale, Droplets, Zap, Milk, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { AnalyzeUploadedMealOutput } from '@/ai/flows/analyze-uploaded-meal-flow';

export default function NewMealPage() {
  const router = useRouter();
  const { addMeal } = useSkinwiseStore();
  const [analysisResult, setAnalysisResult] = useState<(AnalyzeUploadedMealOutput & { photoUri: string, category: string }) | null>(null);

  const handleAnalysisSuccess = (result: AnalyzeUploadedMealOutput & { photoUri: string, category: string }) => {
    setAnalysisResult(result);
  };

  const handleConfirm = () => {
    if (!analysisResult) return;

    addMeal({
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      category: analysisResult.category as any,
      photoUrl: analysisResult.photoUri,
      foodItems: analysisResult.foodItems,
      analysisSummary: analysisResult.analysisSummary,
    });

    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-md mx-auto space-y-6">
        <header className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
            <ArrowLeft />
          </Button>
          <h1 className="text-2xl font-bold">Log Your Meal</h1>
        </header>

        {!analysisResult ? (
          <MealCapture onSuccess={handleAnalysisSuccess} />
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden bg-white">
              <CardHeader className="bg-gradient-to-r from-primary to-accent text-white p-8">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-2xl font-bold">AI Analysis</CardTitle>
                    <p className="text-sm opacity-90 mt-1">Identified triggers for your skin</p>
                  </div>
                  <div className="bg-white/20 p-2 rounded-2xl backdrop-blur-sm">
                    <Info size={24} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                {/* Safe Portion Recommendation */}
                <div className="bg-primary/5 border border-primary/20 p-6 rounded-3xl flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary text-white rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
                    <Scale size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-primary text-sm uppercase tracking-widest mb-1">Safe Portion</h4>
                    <p className="text-lg font-bold text-slate-900 leading-tight">
                      {analysisResult.portionRecommendation}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  {analysisResult.foodItems.map((item, idx) => (
                    <div key={idx} className="space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-lg text-slate-900">{item.name}</h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="rounded-xl px-3 py-1 border-amber-100 bg-amber-50 text-amber-700 font-bold gap-1.5">
                          <Droplets size={12} /> Oil: {item.oilContentEstimate}
                        </Badge>
                        <Badge variant="outline" className="rounded-xl px-3 py-1 border-rose-100 bg-rose-50 text-rose-700 font-bold gap-1.5">
                          <Zap size={12} /> Sugar: {item.sugarContentEstimate}
                        </Badge>
                        <Badge variant="outline" className="rounded-xl px-3 py-1 border-blue-100 bg-blue-50 text-blue-700 font-bold gap-1.5">
                          <Milk size={12} /> Dairy: {item.dairyContentEstimate}
                        </Badge>
                      </div>
                      {item.ingredientsDetected.length > 0 && (
                        <p className="text-[11px] text-muted-foreground font-medium px-1">
                          Detected: {item.ingredientsDetected.join(", ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="bg-slate-900 text-white p-6 rounded-3xl relative overflow-hidden group">
                  <div className="relative z-10 flex gap-4">
                    <AlertCircle size={24} className="text-accent shrink-0" />
                    <p className="text-sm font-medium leading-relaxed italic opacity-90">
                      {analysisResult.analysisSummary}
                    </p>
                  </div>
                  <div className="absolute top-0 right-0 w-24 h-24 bg-accent/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4 pb-10">
              <Button 
                variant="outline" 
                className="rounded-[2rem] h-16 text-lg font-bold border-2 border-primary/20 hover:bg-primary/5"
                onClick={() => setAnalysisResult(null)}
              >
                Retake
              </Button>
              <Button 
                className="rounded-[2rem] h-16 text-lg font-bold gap-2 shadow-xl shadow-primary/20"
                onClick={handleConfirm}
              >
                <Check size={24} /> Confirm
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
