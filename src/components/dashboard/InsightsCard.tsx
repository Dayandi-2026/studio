"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Lightbulb, Scale, Droplets, Zap, Milk, Activity } from "lucide-react";
import type { DailyInsight } from "@/lib/types";
import { cn } from "@/lib/utils";

interface InsightsCardProps {
  insight: DailyInsight | null;
}

export function InsightsCard({ insight }: InsightsCardProps) {
  if (!insight) {
    return (
      <Card className="h-full border-dashed border-2 flex flex-col items-center justify-center p-8 text-center text-muted-foreground bg-white/50 rounded-[2rem]">
        <div className="w-16 h-16 bg-muted/20 rounded-full flex items-center justify-center mb-4">
          <Activity size={32} className="opacity-20" />
        </div>
        <h3 className="text-lg font-bold text-foreground">Unlock Your Glow</h3>
        <p className="text-sm mt-2 max-w-[200px]">Scan your meals today to see your real-time pimple risk and nutrient trackers.</p>
      </Card>
    );
  }

  const trackers = [
    { label: 'Oil Intake', value: insight.oilPercentage || 0, icon: Droplets, color: 'text-amber-500', bg: 'bg-amber-100' },
    { label: 'Sugar Intake', value: insight.sugarPercentage || 0, icon: Zap, color: 'text-rose-500', bg: 'bg-rose-100' },
    { label: 'Dairy Intake', value: insight.dairyPercentage || 0, icon: Milk, color: 'text-blue-500', bg: 'bg-blue-100' },
  ];

  const highIntake = trackers.filter(t => t.value > 80);

  return (
    <div className="space-y-4">
      {/* Pimple Risk Hero */}
      <Card className="border-none shadow-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-[2rem] overflow-hidden relative">
        <CardContent className="pt-8 pb-6 text-center relative z-10">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60">Pimple Risk Level</span>
          <div className="flex items-center justify-center gap-2 mt-2">
            <Activity className={cn("transition-colors", (insight.pimpleRisk || 0) > 70 ? "text-rose-500" : "text-primary")} />
            <h2 className="text-5xl font-bold font-headline">{insight.pimpleRisk}%</h2>
          </div>
          <p className="text-xs opacity-70 mt-2 max-w-[200px] mx-auto">
            Current probability based on your daily food components.
          </p>
        </CardContent>
        {/* Abstract background glow */}
        <div className={cn(
          "absolute -right-10 -bottom-10 w-40 h-40 blur-3xl rounded-full opacity-20",
          (insight.pimpleRisk || 0) > 70 ? "bg-rose-500" : "bg-primary"
        )} />
      </Card>

      {/* Threshold Alerts */}
      {highIntake.length > 0 && (
        <Alert variant="destructive" className="rounded-3xl border-none bg-rose-50 text-rose-900 animate-pulse">
          <AlertCircle className="h-4 w-4 text-rose-600" />
          <AlertTitle className="font-bold">Breaking Point Reached!</AlertTitle>
          <AlertDescription className="text-xs">
            Your {highIntake.map(t => t.label.toLowerCase()).join(' & ')} is currently too high. This significantly increases breakout probability.
          </AlertDescription>
        </Alert>
      )}

      {/* Nutrient Progress Trackers */}
      <Card className="border-none shadow-md bg-white rounded-3xl p-6">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Nutrient Tracker</h3>
        <div className="space-y-6">
          {trackers.map((t) => (
            <div key={t.label} className="space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className={cn("p-1.5 rounded-lg", t.bg, t.color)}>
                    <t.icon size={14} />
                  </div>
                  <span className="text-sm font-medium">{t.label}</span>
                </div>
                <span className="text-xs font-bold">{t.value}%</span>
              </div>
              <Progress value={t.value} className="h-1.5" />
            </div>
          ))}
        </div>
      </Card>

      {/* AI Advice Cards */}
      <div className="grid gap-4">
        <Card className="border-none shadow-md bg-white rounded-3xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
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

        <Card className="border-none shadow-md bg-white rounded-3xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-600">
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
    </div>
  );
}
