import React from 'react';
import ClientDashboard from '@/components/dashboard/client-dashboard';
import { currentUser } from '@clerk/nextjs/server';
import Wrapper from '@/components/global/wrapper';
import { useUser } from '@clerk/nextjs';
import { CalorieBarChart } from '@/components/dashboard/calorie-bar-chart';
import { DataTable } from '@/components/dashboard/data-table';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChartPieChart } from '@/components/dashboard/calorie-pie-chart';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { IconDotsVertical } from '@tabler/icons-react';
import { User } from '@/generated/prisma/client';




const HomeDashboard = async () => {
  const user = await currentUser();

  const plainUser = user
    ? {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.emailAddresses?.[0]?.emailAddress,
        imageUrl: user.imageUrl,
      }
    : null;

  return (
    <ClientDashboard user={plainUser}/>
    
      // <div className="mx-auto max-w-7xl px-6 pb-10 pt-24 space-y-10">

      //   {/* ===== Header ===== */}
      //   <header className="space-y-1 w-full flex justify-between items-center">
      //     <div className="">
      //       <h1 className="text-3xl font-semibold">
      //         Good morning, {user!.firstName} 👋
      //       </h1>
      //       <p className="text-muted-foreground text-sm">
      //         Here’s your fitness overview for today
      //       </p>
      //     </div>
      //     <div className="">
      //       <DropdownMenu>
      //         <DropdownMenuTrigger asChild>
      //           <Button
      //             variant="outline"
      //             className="rounded-md"
      //           >
                  
      //             <span>Push Workout</span>
      //           </Button>
      //             </DropdownMenuTrigger>
      //             <DropdownMenuContent align="end" className="w-32">
      //               <DropdownMenuItem>Pull Workout</DropdownMenuItem>
      //               <DropdownMenuItem>Abs Workout</DropdownMenuItem>
      //               <DropdownMenuItem>Leg Workout</DropdownMenuItem>
      //             </DropdownMenuContent>
      //       </DropdownMenu>
      //     </div>
      //   </header>

      //   <section>
      //     <Card className="bg-gradient-to-br from-indigo-600 to-purple-700 border-none">
      //       <CardHeader>
      //         <CardTitle className="text-white text-lg">
      //           🏋️ Today’s Workout
      //         </CardTitle>
      //       </CardHeader>
      //       <CardContent className="space-y-4">
      //         <div>
      //           <p className="font-medium">Upper Body Strength</p>
      //           <p className="text-sm opacity-80">
      //             45 min • Beginner • Fat Loss
      //           </p>
      //         </div>

      //         <ul className="text-sm space-y-1 opacity-90">
      //           <li>• Push-ups — 3×12</li>
      //           <li>• Dumbbell Rows — 3×10</li>
      //           <li>• Shoulder Press — 3×8</li>
      //           <li>• Plank — 3×45s</li>
      //         </ul>

      //         <Button className="w-fit bg-white text-black hover:bg-neutral-200">
      //           Start Workout
      //         </Button>
      //       </CardContent>
      //     </Card>
      //   </section>

      //   {/* ===== Top Stats ===== */}
      //   <section className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
      //     <div className="flex md:flex-row flex-col gap-3">
      //       <Card className="bg-neutral-900 w-full">
      //         <CardHeader>
      //           <CardTitle className="text-sm">Calories Today</CardTitle>
      //         </CardHeader>
      //         <CardContent className="flex justify-center">
      //           <ChartPieChart />
      //         </CardContent>
      //       </Card>

      //       <Card className="bg-neutral-900 w-full">
      //         <CardHeader>
      //           <CardTitle className="text-sm">Macro Breakdown</CardTitle>
      //         </CardHeader>
      //         <CardContent>
      //           <ChartPieChart />
      //         </CardContent>
      //       </Card>
      //     </div>

      //     <Card className="bg-neutral-900">
      //       <CardHeader>
      //         <CardTitle className="text-sm">Weekly Workouts</CardTitle>
      //       </CardHeader>
            
      //         <CardContent className=" p-0">
      //           <CalorieBarChart />
      //         </CardContent>
            
      //     </Card>
      //   </section>

      //   {/* ===== Data Table (Secondary) ===== */}
      //   {/* <section className="space-y-3">
      //     <h2 className="text-lg font-semibold">Activity History</h2>
      //     <DataTable data={data} />
      //   </section> */}

      // </div>
  )
}

export default HomeDashboard;
