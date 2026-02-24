"use client"
import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, ChevronDownIcon } from 'lucide-react'
import { formatDateLong } from '@/utils/date'
import { useRouter } from 'next/navigation'
import { PlanProps } from '@/constants/types'

export const PlanIdUI = ({plan}: PlanProps) => {
  const router = useRouter();
  return (
    <div className='h-screen mx-auto max-w-7xl px-6 space-y-10 pb-4'>
      <div className="pt-10">
        <header className='w-full '>
          <nav className="flex sm:flex-row flex-col justify-between items-start sm:items-center border-b pb-4">
            <div className="text-left">
              <h1 className='text-2xl sm:text-3xl font-semibold'>Plan: {plan?.name}</h1>
              <p className='text-muted-foreground text-xs sm:text-sm'>Created at: {formatDateLong(plan.createdAt)}</p>

            </div>
            <div className="sm:mt-0 mt-4">
              <Button variant="outline" size="sm" className='rounded-md' onClick={() => router.push(`/dashboard/plans/${plan.id}/edit`)}>Edit Plan</Button>
            </div>
          </nav>
        </header>
        <div className="pt-10">
          <Tabs defaultValue="workout" className="w-full">
            <TabsList className='w-full'>
              <TabsTrigger value="workout">Workout</TabsTrigger>
              <TabsTrigger value="diet">Diet</TabsTrigger>
            </TabsList>
            <div className="pt-6 pb-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className='w-4 h-4'/>
                <span className='uppercase'>schedule: <span className='capitalize'>monday, tuesday, wednesday, thursday, friday</span></span>
              </div>
            </div>
            <TabsContent value="workout">
              <Card className="mx-auto w-full py-0 bg-[#2f2f2f]">
                <CardContent className='px-0'>
                    {plan.workoutPlan.map((plan) => (
                    <Collapsible className=" rounded-md p-3 ">
                        <CollapsibleTrigger className="group flex w-full items-center justify-between px-3 py-2 text-sm cursor-pointer duration-200 hover:bg-accent rounded-lg uppercase">
                            {plan.day}
                            <div className="flex items-center gap-2">
                                <span className='uppercase text-xs text-muted-foreground'>{plan.exercises.length} EXERCISES</span>
                                    <ChevronDownIcon className="w-5 h-5 ml-auto transition-transform duration-400 group-data-panel-open:rotate-180" />
                            </div>
                        </CollapsibleTrigger>
                        <CollapsibleContent className=" ">
                            <ul className='flex flex-col gap-2 mt-4'>
                                {plan.exercises.map((exercise) => (
                                    <li className="flex justify-between sm:flex-row flex-col items-start sm:items-center border rounded-lg py-2 px-4 text-sm">
                                        <div className=''>
                                        {exercise.exercise}
                                        </div>
                                        <div className="flex items-center gap-2 sm:justify-end justify-start pt-2 sm:pt-0">
                                          <div className="text-xs rounded-md py-1 px-2 text-blue-200 bg-blue-800">
                                              {exercise.sets} SETS
                                          </div>
                                          <div className="text-xs rounded-md py-1 px-2 text-blue-50 bg-blue-500">
                                              {exercise.reps} REPS
                                          </div>
                                        </div>
                                    </li>
                                ))}
                               
                            </ul>
                        </CollapsibleContent>
                    </Collapsible>
                    ))}
                  
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="diet">
                <div className="flex justify-between items-center py-2 border-b">
                    <span className='uppercase text-sm text-muted-foreground'>
                        daily calorie goal
                    </span>
                    <span className='uppercase'>
                        {plan.dietPlan.calorieGoal} kcal
                    </span>
                </div>
              <Card className="mx-auto w-full py-0 mt-3 bg-[#2f2f2f]">
                <CardContent className='px-0'>
                    {plan.dietPlan.days.map((day) => (
                        <Collapsible key={day.day} className="rounded-md p-3">
                            <CollapsibleTrigger className="group flex w-full items-center justify-between px-3 py-2 text-sm cursor-pointer duration-200 hover:bg-accent rounded-lg uppercase">
                            {day.day}
                            <ChevronDownIcon className="w-5 h-5 ml-auto transition-transform duration-400 group-data-panel-open:rotate-180" />
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                            <ul className="flex flex-col gap-3 mt-4">
                                {day.meals.map((meal) => (
                                <li key={meal.name} className="flex flex-col items-start border rounded-lg py-2 px-4 text-sm">
                                    <div className="text-blue-500">{meal.name}</div>
                                    <div className="flex flex-col gap-1">
                                    {meal.foods.map((food) => (
                                        <div key={food.name} className='text-xs'>
                                        {food.name} — {food.quantity} {food.unit}
                                        </div>
                                    ))}
                                    </div>
                                </li>
                                ))}
                            </ul>
                            </CollapsibleContent>
                        </Collapsible>
                        ))}

                    
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}