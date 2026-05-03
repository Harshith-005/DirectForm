"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface AnalyticsChartProps {
  data: { date: string; count: number }[];
}

export default function AnalyticsChart({ data }: AnalyticsChartProps) {
  const chartData = useMemo(() => {
    // Fill in missing dates for the last 30 days to have a continuous chart
    const filledData = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dataMap = new Map(data.map((item) => [item.date, item.count]));

    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      
      filledData.push({
        date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        fullDate: dateStr,
        Submissions: dataMap.get(dateStr) || 0,
      });
    }

    return filledData;
  }, [data]);

  return (
    <div className="bg-card border border-[hsl(var(--border))] rounded-md p-5 h-[300px] w-full flex flex-col">
      <h2 className="text-sm font-medium text-foreground mb-4">Submissions (Last 30 Days)</h2>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} 
              axisLine={false} 
              tickLine={false}
              dy={10}
              minTickGap={20}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} 
              axisLine={false} 
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: "hsl(var(--muted))" }}
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                borderColor: "hsl(var(--border))",
                borderRadius: "6px",
                fontSize: "12px",
                color: "hsl(var(--foreground))"
              }}
              itemStyle={{ color: "hsl(var(--foreground))" }}
            />
            <Bar 
              dataKey="Submissions" 
              fill="#4f46e5" 
              radius={[4, 4, 0, 0]} 
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
