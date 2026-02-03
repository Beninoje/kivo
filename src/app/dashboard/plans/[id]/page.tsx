import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, ChevronDownIcon } from 'lucide-react'

type Props = {
  params: {
    id: string;
  };
}

const PlanId = ({params}: Props) => {
    const { id } = params;
  return (
    <div className='h-full mx-auto max-w-7xl px-6 space-y-10'>
      <div className="pt-10">
        <header className='w-full text-left'>
          <h1 className='text-3xl font-semibold'>Plan: Fat Loss Plan</h1>
          <p className='text-muted-foreground text-sm'>Created at: April 27, 2024</p>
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
                  <Collapsible className=" rounded-md p-3 ">
                    <CollapsibleTrigger className="group flex w-full items-center justify-between px-3 py-2 text-sm cursor-pointer">
                        MONDAY
                        <div className="flex items-center gap-2">
                          <span className='uppercase text-xs text-muted-foreground'>6 EXERCISES</span>
                          <ChevronDownIcon className="w-5 h-5 ml-auto transition-transform duration-400 group-data-panel-open:rotate-180" />
                        </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent className=" ">
                    <ul className='flex flex-col gap-2 mt-4'>
                      <li className="flex justify-between items-center border rounded-lg py-2 px-4 text-sm">
                        <div className=''>
                          Barbell Bench Press
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-xs rounded-md py-1 px-2 text-blue-200 bg-blue-800">
                            4 SETS
                          </div>
                          <div className="text-xs rounded-md py-1 px-2 text-blue-50 bg-blue-500">
                            6 REPS
                          </div>
                        </div>
                      </li>
                      <li className="flex justify-between items-center border rounded-lg py-2 px-4 text-sm">
                        <div className=''>
                          Barbell Bench Press
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-xs rounded-md py-1 px-2 text-blue-200 bg-blue-800">
                            4 SETS
                          </div>
                          <div className="text-xs rounded-md py-1 px-2 text-blue-50 bg-blue-500">
                            6 REPS
                          </div>
                        </div>
                      </li>
                    </ul>
                    </CollapsibleContent>
                  </Collapsible>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="diet">
              <Card className="mx-auto w-full py-0 bg-[#2f2f2f]">
                <CardContent className='px-0'>
                  <Collapsible className=" rounded-md p-3 ">
                    <CollapsibleTrigger className="group flex w-full items-center justify-between px-3 py-2 text-sm cursor-pointer">
                        MONDAY
                        <div className="flex items-center gap-2">
                          <span className='uppercase text-xs text-muted-foreground'>6 EXERCISES</span>
                          <ChevronDownIcon className="w-5 h-5 ml-auto transition-transform duration-400 group-data-panel-open:rotate-180" />
                        </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent className=" ">
                    <ul className='flex flex-col gap-2 mt-4'>
                      <li className="flex justify-between items-center border rounded-lg py-2 px-4 text-sm">
                        <div className=''>
                          Barbell Bench Press
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-xs rounded-md py-1 px-2 text-blue-200 bg-blue-800">
                            4 SETS
                          </div>
                          <div className="text-xs rounded-md py-1 px-2 text-blue-50 bg-blue-500">
                            6 REPS
                          </div>
                        </div>
                      </li>
                      <li className="flex justify-between items-center border rounded-lg py-2 px-4 text-sm">
                        <div className=''>
                          Barbell Bench Press
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-xs rounded-md py-1 px-2 text-blue-200 bg-blue-800">
                            4 SETS
                          </div>
                          <div className="text-xs rounded-md py-1 px-2 text-blue-50 bg-blue-500">
                            6 REPS
                          </div>
                        </div>
                      </li>
                    </ul>
                    </CollapsibleContent>
                  </Collapsible>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

export default PlanId