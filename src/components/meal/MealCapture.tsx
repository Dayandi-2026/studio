"use client";

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Camera, Upload, Loader2, Check, X, Info } from 'lucide-react';
import { analyzeUploadedMeal, type AnalyzeUploadedMealOutput } from '@/ai/flows/analyze-uploaded-meal-flow';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import Image from 'next/image';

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
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Could not analyze the image. Please try again.",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-3">
        <label className="text-sm font-semibold">Is this meal for breakfast, lunch, dinner or other?</label>
        <Select value={category} onValueChange={(v: any) => setCategory(v)}>
          <SelectTrigger className="h-12 rounded-xl">
            <SelectValue placeholder="Select Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Breakfast">Breakfast</SelectItem>
            <SelectItem value="Lunch">Lunch</SelectItem>
            <SelectItem value="Dinner">Dinner</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {!image ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-primary/20 rounded-2xl h-64 flex flex-col items-center justify-center bg-primary/5 cursor-pointer hover:bg-primary/10 transition-colors"
        >
          <Camera size={48} className="text-primary mb-4" />
          <p className="font-medium">Tap to snap or upload meal</p>
          <p className="text-xs text-muted-foreground mt-1 text-center px-4">
            Upload a clear photo of your meal for accurate AI analysis.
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
          <div className="relative rounded-2xl overflow-hidden aspect-video bg-muted group">
            <Image src={image} alt="Meal preview" fill className="object-cover" />
            <Button 
              size="icon" 
              variant="destructive" 
              className="absolute top-2 right-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => setImage(null)}
            >
              <X size={18} />
            </Button>
          </div>

          <Button 
            className="w-full h-14 rounded-2xl text-lg gap-2 shadow-lg" 
            disabled={analyzing}
            onClick={handleAnalyze}
          >
            {analyzing ? (
              <><Loader2 className="animate-spin" /> Analyzing Content...</>
            ) : (
              <><Check size={20} /> Identify Food & Skin Impact</>
            )}
          </Button>
        </div>
      )}

      <Card className="bg-secondary/20 border-none rounded-2xl">
        <CardContent className="p-4 flex gap-3 text-sm">
          <Info size={20} className="text-primary shrink-0" />
          <p className="text-muted-foreground">
            Our AI analyzes oil, sugar, and dairy content to predict impact on your specific skin type.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
