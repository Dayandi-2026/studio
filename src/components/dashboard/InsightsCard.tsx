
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

  const highIntake = trackers.filter(t => t.value >= 80);
  const isHighRisk = (insight.pimpleRisk || 0) >= 70;

  return (
    <div className="space-y-4">
      {/* Pimple Risk Hero */}
      <Card className={cn(
        "border-none shadow-xl transition-all duration-500 rounded-[2rem] overflow-hidden relative",
        isHighRisk ? "bg-gradient-to-br from-rose-950 to-rose-900" : "bg-gradient-to-br from-slate-900 to-slate-800"
      )}>
        <CardContent className="pt-8 pb-6 text-center relative z-10">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60 text-white">Pimple Risk Level</span>
          <div className="flex items-center justify-center gap-2 mt-2">
            <Activity className={cn("transition-colors", isHighRisk ? "text-rose-400 animate-pulse" : "text-primary")} />
            <h2 className="text-5xl font-bold font-headline text-white">{insight.pimpleRisk}%</h2>
          </div>
          <p className="text-xs text-white opacity-70 mt-2 max-w-[200px] mx-auto">
            {isHighRisk ? "Caution: High breakout probability detected." : "Current probability based on your daily food components."}
          </p>
        </CardContent>
        {/* Abstract background glow */}
        <div className={cn(
          "absolute -right-10 -bottom-10 w-40 h-40 blur-3xl rounded-full opacity-30",
          isHighRisk ? "bg-rose-500" : "bg-primary"
        )} />
      </Card>

      {/* Threshold Alerts */}
      {(highIntake.length > 0 || isHighRisk) && (
        <Alert variant="destructive" className="rounded-3xl border-none bg-rose-50 text-rose-900 shadow-sm">
          <AlertCircle className="h-4 w-4 text-rose-600" />
          <AlertTitle className="font-bold">Skin Warning!</AlertTitle>
          <AlertDescription className="text-xs space-y-2">
            <p>
              {highIntake.length > 0 
                ? `Your ${highIntake.map(t => t.label.toLowerCase()).join(' & ')} intake is currently in the danger zone.`
                : "Your overall breakout risk has passed the safe threshold."}
            </p>
            <div className="bg-white/50 p-2 rounded-xl border border-rose-100 italic">
              Health Tip: Drink extra water and consider a gentle facial cleanse tonight to minimize impact.
            </div>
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
                <span className={cn("text-xs font-bold", t.value >= 80 ? "text-rose-600" : "")}>{t.value}%</span>
              </div>
              <Progress value={t.value} className="h-1.5" />
            </div>
          ))}
        </div>
      </Card>

      {/* AI Advice Cards (only show if data is generated) */}
      {insight.skinHealthAdvice && (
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
      )}
    </div>
  );
}
