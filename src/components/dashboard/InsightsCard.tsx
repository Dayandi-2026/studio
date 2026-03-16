"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Lightbulb, Scale } from "lucide-react";
import type { DailyInsight } from "@/lib/types";

interface InsightsCardProps {
  insight: DailyInsight | null;
}

export function InsightsCard({ insight }: InsightsCardProps) {
  if (!insight) {
    return (
      <Card className="h-full border-dashed border-2 flex flex-col items-center justify-center p-8 text-center text-muted-foreground bg-transparent">
        <Lightbulb size={40} className="mb-4 opacity-20" />
        <p>Scan your meals today to unlock personalized skin insights and risk assessments.</p>
      </Card>
    );
  }

  return (
    <div className="grid gap-4">
      <Card className="border-none shadow-md bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2 text-primary">
            <Lightbulb size={18} />
            Skin Health Advice
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {insight.skinHealthAdvice}
          </p>
        </CardContent>
      </Card>

      <Card className="border-none shadow-md bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2 text-accent">
            <AlertCircle size={18} />
            Risk Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {insight.riskAssessment}
          </p>
        </CardContent>
      </Card>

      <Card className="border-none shadow-md bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2 text-slate-600">
            <Scale size={18} />
            Portion Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {insight.portionControlRecommendations}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}