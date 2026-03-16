"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSkinwiseStore } from '@/lib/store';
import { MealCapture } from '@/components/meal/MealCapture';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Check, AlertCircle } from 'lucide-react';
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
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft />
          </Button>
          <h1 className="text-2xl font-bold">Log Your Meal</h1>
        </header>

        {!analysisResult ? (
          <MealCapture onSuccess={handleAnalysisSuccess} />
        ) : (
          <div className="space-y-6">
            <Card className="rounded-3xl border-none shadow-xl overflow-hidden bg-white">
              <CardHeader className="bg-primary text-white p-6">
                <CardTitle className="text-xl">Content Analysis</CardTitle>
                <p className="text-sm opacity-80">Identified {analysisResult.foodItems.length} items</p>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {analysisResult.foodItems.map((item, idx) => (
                  <div key={idx} className="pb-4 border-b last:border-none last:pb-0">
                    <h4 className="font-semibold text-lg">{item.name}</h4>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-100 flex gap-1 items-center">
                        Oil: {item.oilContentEstimate}
                      </Badge>
                      <Badge variant="secondary" className="bg-rose-50 text-rose-700 border-rose-100 flex gap-1 items-center">
                        Sugar: {item.sugarContentEstimate}
                      </Badge>
                      <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100 flex gap-1 items-center">
                        Dairy: {item.dairyContentEstimate}
                      </Badge>
                    </div>
                  </div>
                ))}

                <div className="bg-secondary/20 p-4 rounded-2xl flex gap-3 text-sm italic text-muted-foreground">
                  <AlertCircle size={20} className="text-primary shrink-0" />
                  <p>{analysisResult.analysisSummary}</p>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button variant="outline" className="flex-1 rounded-2xl h-14" onClick={() => setAnalysisResult(null)}>
                Retake
              </Button>
              <Button className="flex-2 rounded-2xl h-14 gap-2 px-8" onClick={handleConfirm}>
                <Check size={20} /> Looks Correct
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}