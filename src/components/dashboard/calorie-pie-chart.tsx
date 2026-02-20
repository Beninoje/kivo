"use client"

import { TrendingUp } from "lucide-react"
import { Pie, PieChart } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { CalorieLog } from "@/generated/prisma/client"
import { Plan } from "@/constants/types"
import { isSameDay } from "@/utils/date"

export const description = "A simple pie chart"

const chartData = [
  { browser: "chrome", visitors: 275, fill: "var(--color-chrome)" },
  { browser: "safari", visitors: 200, fill: "var(--color-safari)" },
]

const chartConfig = {
  visitors: {
    label: "Visitors",
  },
  chrome: {
    label: "Chrome",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

export function ChartPieChart({ calorieLogs, selectedPlan }: { calorieLogs: CalorieLog[], selectedPlan: Plan | null }) {
  const todaysCalories = calorieLogs.filter((log) => isSameDay(log.loggedAt, new Date())).reduce((acc, log) => acc + log.calories, 0)
  const dietPlan = selectedPlan?.dietPlan as unknown as { calorieGoal?: number } | undefined
  const remainingCalories = Math.max((dietPlan?.calorieGoal || 0) - todaysCalories, 0)
  const chartData = [
    { label: "Today", value: todaysCalories, fill: "var(--chart-1)" },
    { label: "Remaining", value: remainingCalories, fill: "#91cdf2" }, // light blue for Remaining
  ]
  return (
    <Card className="flex flex-col w-full border-0">
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square h-52"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="label"
              innerRadius={48}
              outerRadius={72}
              paddingAngle={4}
              cornerRadius={8}
              stroke="var(--background)"
              strokeWidth={2}
            />
          </PieChart>
        </ChartContainer>
        <div className="mt-2 flex items-center justify-center gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-chart-1" />
            Today
          </div>
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#91cdf2]" />
            Remaining
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
