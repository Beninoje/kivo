"use client"

import { TrendingUp } from "lucide-react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis } from "recharts"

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
import { WorkoutSession } from "@/generated/prisma/client"
import { Plan } from "@/constants/types"

export const description = "A bar chart with a label"

const chartConfig = {
  workouts: {
    label: "Workouts",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

export function WorkoutSessionBarChart({ workoutSessions, selectedPlan }: { workoutSessions: WorkoutSession[], selectedPlan: Plan | null }) {
  const weekdayOrder = ["Mon", "Tue", "Wed", "Thu", "Fri"]
  const weekData = weekdayOrder.map((day) => ({ day, workouts: 0 }))

  workoutSessions.forEach((session) => {
    // Only count if the session is associated with the currently selected plan
    if (selectedPlan && session.planId === selectedPlan.id) {
      const label = session.completedAt.toLocaleDateString("en-US", { weekday: "short" })
      const idx = weekdayOrder.indexOf(label)
      if (idx >= 0) {
        weekData[idx].workouts += 1
      }
    }
  })

  return (
    <Card className="bg-transparent w-full border-0 p-0">
      <CardContent className="p-0">
        <ChartContainer config={chartConfig} className="">
          <BarChart
            accessibilityLayer
            data={weekData}
            margin={{
              top: 20,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Bar dataKey="workouts" fill="var(--chart-1)" radius={8} barSize={36} maxBarSize={48}>
              <LabelList
                position="top"
                offset={12}
                className="fill-foreground"
                fontSize={12}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
