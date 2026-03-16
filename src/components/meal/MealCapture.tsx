"use client";

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Camera, Image as ImageIcon, Loader2, Check, X, Info, Coffee, Sun, Moon, Utensils } from 'lucide-react';
import { analyzeUploadedMeal, type AnalyzeUploadedMealOutput } from '@/ai/flows/analyze-uploaded-meal-flow';
import { toast } from '@/hooks/use-toast';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface MealCaptureProps {
  onSuccess: (data: AnalyzeUploadedMealOutput & { photoUri: string, category: string }) => void;
}

export function MealCapture({ onSuccess }: MealCaptureProps) {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [category, setCategory] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Other'>('Lunch');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 4MB limit for better server action compatibility
      const maxSize = 4 * 1024 * 1024;
      if (file.size > maxSize) {
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Please upload an image smaller than 4MB for faster analysis.",
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;

    try {
      setAnalyzing(true);
      const result = await analyzeUploadedMeal({
        photoDataUri: image,
        mealCategory: category
      });
      
      onSuccess({ ...result, photoUri: image, category });
      toast({
        title: "Meal Analyzed",
        description: "Your food content has been identified successfully.",
      });
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: error.message || "Could not analyze the image. Please try a smaller photo or check your connection.",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const categories = [
    { id: 'Breakfast', icon: Coffee, label: 'Breakfast' },
    { id: 'Lunch', icon: Sun, label: 'Lunch' },
    { id: 'Dinner', icon: Moon, label: 'Dinner' },
    { id: 'Other', icon: Utensils, label: 'Other' },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <label className="text-sm font-bold text-center block text-muted-foreground uppercase tracking-widest">
          Which meal is this?
        </label>
        <div className="grid grid-cols-2 gap-3">
          {categories.map((item) => {
            const Icon = item.icon;
            const isSelected = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id as any)}
                className={cn(
                  "flex flex-col items-center justify-center p-5 rounded-[2rem] border-2 transition-all duration-300 gap-2 group relative overflow-hidden",
                  isSelected 
                    ? "border-primary bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]" 
                    : "border-border bg-white hover:border-primary/30 text-muted-foreground hover:bg-primary/5"
                )}
              >
                <Icon 
                  size={28} 
                  className={cn(
                    "transition-transform group-hover:rotate-12 duration-300", 
                    isSelected ? "text-white" : "text-primary"
                  )} 
                />
                <span className="text-xs font-bold tracking-tight">{item.label}</span>
                {isSelected && (
                  <div className="absolute top-2 right-2">
                    <Check size={12} className="text-white opacity-60" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {!image ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="group border-2 border-dashed border-primary/20 rounded-[2.5rem] h-72 flex flex-col items-center justify-center bg-primary/5 cursor-pointer hover:bg-primary/10 transition-all duration-500 hover:border-primary/40 shadow-sm hover:shadow-inner"
        >
          <div className="flex gap-4 mb-6">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-primary shadow-lg group-hover:scale-110 transition-transform duration-500">
              <Camera size={32} />
            </div>
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-primary shadow-lg group-hover:scale-110 transition-transform duration-500">
              <ImageIcon size={32} />
            </div>
          </div>
          <p className="font-bold text-lg text-primary">Snap or Upload Meal</p>
          <p className="text-xs text-muted-foreground mt-2 text-center px-8 opacity-70">
            Take a photo or choose from your gallery (max 4MB) for instant AI analysis.
          </p>
          <input 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative rounded-[2.5rem] overflow-hidden aspect-video bg-muted group shadow-2xl">
            <Image src={image} alt="Meal preview" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
               <Button 
                size="sm" 
                variant="destructive" 
                className="rounded-full gap-2 px-4 shadow-xl"
                onClick={() => setImage(null)}
              >
                <X size={16} /> Retake Photo
              </Button>
            </div>
          </div>

          <Button 
            className="w-full h-16 rounded-[2rem] text-lg font-bold gap-3 shadow-xl shadow-primary/20 transition-all active:scale-95" 
            disabled={analyzing}
            onClick={handleAnalyze}
          >
            {analyzing ? (
              <><Loader2 className="animate-spin" /> Analyzing Your Glow...</>
            ) : (
              <><Check size={24} /> Identify & Predict Impact</>
            )}
          </Button>
        </div>
      )}

      <Card className="bg-secondary/30 border-none rounded-[2rem] overflow-hidden">
        <CardContent className="p-5 flex gap-4 text-sm items-center">
          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary shrink-0">
            <Info size={20} />
          </div>
          <p className="text-muted-foreground font-medium leading-tight">
            Our AI analyzes content based on your <span className="text-primary font-bold">unique skin profile</span> for precise results.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
