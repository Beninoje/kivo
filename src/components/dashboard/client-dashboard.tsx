"use client"
import React, { useState } from 'react'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/ui/sidebar/app-sidebar';
import { Separator } from '@/components/ui/separator';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { useUser } from '@clerk/nextjs';
import { currentUser } from '@clerk/nextjs/server';
import Wrapper from '@/components/global/wrapper';
import { WorkoutSessionBarChart } from '@/components/dashboard/calorie-bar-chart';
import { DataTable } from '@/components/dashboard/data-table';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChartPieChart } from '@/components/dashboard/calorie-pie-chart';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { IconDotsVertical } from '@tabler/icons-react';

import { getGreetingBasedOnTime, getTodayName, isSameDay } from '@/utils/date';
import { Dumbbell } from 'lucide-react';
import { Plan, WorkoutDay } from '@/constants/types';
import { CalorieLog, WeightLog, WorkoutSession } from '@/generated/prisma/client';


type Props = {
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    plans: Plan[];
    calorieLogs: CalorieLog[];
    weightLogs: WeightLog[];
    workoutSessions: WorkoutSession[];
  } | null;
};

const ClientDashboard = ({user}:Props) => {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(user?.plans?.[0] ?? null)

  const todayName = getTodayName()

  const todaysWorkout = selectedPlan?.workoutPlan.find((workout: WorkoutDay) => workout.day === todayName)
  const greetingName = user?.firstName ?? "there"

  return (
        <div className="mx-auto max-w-7xl px-6 pb-10 pt-24 space-y-10">

        {/* ===== Header ===== */}
        <header className="space-y-1 w-full flex justify-between items-center">
          <div className="">
            <h1 className="text-3xl font-semibold">
              {getGreetingBasedOnTime()}, {greetingName} 👋
            </h1>
            <p className="text-muted-foreground text-sm pt-2">
              Here’s your fitness overview for today
            </p>
          </div>
          <div className="">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
               <Button variant="outline" className="rounded-md">
                <span>{selectedPlan?.name ?? "Select plan"}</span>
              </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64">
                    {user?.plans.map((plan) => (
                      <DropdownMenuItem key={plan.id} onClick={()=> setSelectedPlan(plan)}>
                        {plan.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <section>
          <Card className="relative overflow-hidden
  bg-linear-to-br from-zinc-900 via-zinc-800 to-zinc-900
  border border-zinc-700/50
  shadow-lg shadow-black/30">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.15),transparent_60%)]" />
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <Dumbbell/>
                Today’s Workout
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="font-medium">{selectedPlan?.name}</p>
              </div>

              {todaysWorkout ? (
                <ul className="text-sm space-y-1 opacity-90">
                  {todaysWorkout.exercises.map((exercise: any) => (
                    <li key={exercise.id}>• {exercise.exercise} — {exercise.sets}×{exercise.reps || exercise.duration}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground opacity-90">No Workouts for today</p>
              )}

              <Button className="w-fit rounded-lg py-1! px-3" variant="primary"   >
                <a href={`/dashboard/plans/${selectedPlan?.id}`}>
                  View Workout
                </a>
              </Button>
            </CardContent>
          </Card>
        </section>

        {/* ===== Top Stats ===== */}
        <section className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
          <div className="flex md:flex-row flex-col gap-3">
            <Card className="bg-neutral-900 w-full">
              <CardHeader>
                <CardTitle className="text-sm">Calories Today</CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <ChartPieChart calorieLogs={user?.calorieLogs || []} selectedPlan={selectedPlan}/>
              </CardContent>
            </Card>

            {/* <Card className="bg-neutral-900 w-full">
              <CardHeader>
                <CardTitle className="text-sm">Macro Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartPieChart />
              </CardContent>
            </Card> */}
          </div>

          <Card className="bg-neutral-900">
            <CardHeader>
              <CardTitle className="text-sm">Weekly Workouts</CardTitle>
            </CardHeader>
            
              <CardContent className=" p-0">
                <WorkoutSessionBarChart workoutSessions={user?.workoutSessions || []} selectedPlan={selectedPlan}/>
              </CardContent>
            
          </Card>
        </section>

        {/* ===== Data Table (Secondary) ===== */}
        {/* <section className="space-y-3">
          <h2 className="text-lg font-semibold">Activity History</h2>
          <DataTable data={data} />
        </section> */}

      </div>
  )
}

export default ClientDashboard