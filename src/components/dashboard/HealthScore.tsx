"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface HealthScoreProps {
  score: number;
}

export function HealthScore({ score }: HealthScoreProps) {
  // Normalize score for SVG stroke
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getScoreColor = (s: number) => {
    if (s >= 80) return "text-primary";
    if (s >= 50) return "text-accent";
    return "text-destructive";
  };

  const getScoreLabel = (s: number) => {
    if (s >= 80) return "Excellent";
    if (s >= 50) return "Fair";
    return "Poor";
  };

  return (
    <Card className="overflow-hidden border-none shadow-xl bg-gradient-to-br from-white to-secondary/30">
      <CardContent className="pt-8 pb-6 flex flex-col items-center justify-center relative">
        <div className="relative flex items-center justify-center">
          <svg className="w-40 h-40 transform -rotate-90">
            <circle
              className="text-muted/20"
              strokeWidth="10"
              stroke="currentColor"
              fill="transparent"
              r={radius}
              cx="80"
              cy="80"
            />
            <circle
              className={cn("transition-all duration-1000 ease-out", getScoreColor(score))}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r={radius}
              cx="80"
              cy="80"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-4xl font-bold font-headline">{score}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-widest">Score</span>
          </div>
        </div>
        
        <div className="mt-4 text-center">
          <h3 className={cn("text-lg font-semibold", getScoreColor(score))}>
            {getScoreLabel(score)} Skin Health
          </h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-[200px]">
            Based on your meal quality and skin profile.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}