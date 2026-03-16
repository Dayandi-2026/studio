"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const data = [
  { day: "Mon", score: 72 },
  { day: "Tue", score: 65 },
  { day: "Wed", score: 84 },
  { day: "Thu", score: 78 },
  { day: "Fri", score: 91 },
  { day: "Sat", score: 82 },
  { day: "Sun", score: 85 },
];

export function WeeklyChart() {
  return (
    <Card className="border-none shadow-md bg-white">
      <CardHeader>
        <CardTitle className="text-lg">Weekly Progress</CardTitle>
        <CardDescription>Your skin health score trend over the last 7 days.</CardDescription>
      </CardHeader>
      <CardContent className="h-[250px] pt-0">
        <ChartContainer
          config={{
            score: {
              label: "Health Score",
              color: "hsl(var(--primary))",
            },
          }}
          className="h-full w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                dy={10}
              />
              <YAxis hide domain={[0, 100]} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="score"
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}