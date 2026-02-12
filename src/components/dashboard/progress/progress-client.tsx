"use client"
import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { FitnessProfile, Plan } from '@/generated/prisma/client';

type Props = {
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    plans: Plan[];
    fitnessProfile: FitnessProfile | null;
  } | null;
}

const ProgressClient = ({user}: Props) => {
  const currentWeight = user?.fitnessProfile?.weightKg;
  const [weightInput, setWeightInput] = React.useState(currentWeight ? currentWeight : 0)
  const [caloriesInput, setCaloriesInput] = React.useState(0)
  return (
    <div className="h-full mx-auto max-w-7xl px-6 space-y-8">
      <header className="pt-8">
        <h1 className="text-3xl font-semibold">Progress</h1>
        <p className="text-sm text-muted-foreground">Track workouts, weight, and nutrition over time.</p>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className='relative overflow-hidden
  bg-linear-to-br from-zinc-900 via-zinc-800 to-zinc-900
  border border-zinc-700/50
  shadow-lg shadow-black/30'>
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.15),transparent_60%)]" />

          <CardHeader>
            <CardTitle>Current Weight</CardTitle>
            <CardDescription>Latest weight log</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{currentWeight ? `${currentWeight} kg` : "-- kg"}</div>
            <div className="text-xs text-muted-foreground">No entries yet</div>
          </CardContent>
        </Card>
        <Card className='relative overflow-hidden
  bg-linear-to-br from-zinc-900 via-zinc-800 to-zinc-900
  border border-zinc-700/50
  shadow-lg shadow-black/30'>
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.15),transparent_60%)]" />

          <CardHeader>
            <CardTitle>Weekly Workouts</CardTitle>
            <CardDescription>Sessions completed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">--</div>
            <div className="text-xs text-muted-foreground">This week</div>
          </CardContent>
        </Card>
        <Card className='relative overflow-hidden
  bg-linear-to-br from-zinc-900 via-zinc-800 to-zinc-900
  border border-zinc-700/50
  shadow-lg shadow-black/30'>
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.15),transparent_60%)]" />

          <CardHeader>
            <CardTitle>Current Calories</CardTitle>
            <CardDescription>Current calories intake</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">--</div>
            <div className="text-xs text-muted-foreground">No entries yet</div>
          </CardContent>
        </Card>
      </section>

      <Tabs defaultValue="weight" className="w-full">
        <TabsList className="w-full">
          <TabsTrigger  value="weight">Weight</TabsTrigger>
          <TabsTrigger value="calories">Calories</TabsTrigger>
          <TabsTrigger value="plans">Plans</TabsTrigger>
        </TabsList>


        <TabsContent value="weight">
          <Card className="bg-[#2f2f2f]">
            <CardHeader>
              <CardTitle>Weight History</CardTitle>
              <CardDescription>Track changes over time</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-md border border-border/60 p-4 text-sm text-muted-foreground">
                No weight logs yet.
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="primary" className='rounded-md'>Add weight log</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add current weight</DialogTitle>
                    <DialogDescription>Enter your weight in kilograms.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2">
                    <Input
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="e.g. 72.5"
                      value={weightInput}
                      onChange={(e) => setWeightInput(Number(e.target.value))}
                    />
                  </div>
                  <DialogFooter>
                    <Button variant="outline" className='rounded-md'>Cancel</Button>
                    <Button variant="primary" className='rounded-md'>Save</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calories">
          <Card className="bg-[#2f2f2f]">
            <CardHeader>
              <CardTitle>Calorie Logs</CardTitle>
              <CardDescription>Daily calorie intake</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-md border border-border/60 p-4 text-sm text-muted-foreground">
                No calorie logs yet.
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="primary" className='rounded-md'>Add calorie log</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add current calories</DialogTitle>
                    <DialogDescription>Enter your calories intake.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2">
                    <Input
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="e.g. 72.5"
                      value={caloriesInput}
                      onChange={(e) => setCaloriesInput(Number(e.target.value))}
                    />
                  </div>
                  <DialogFooter>
                    <Button variant="outline" className='rounded-md'>Cancel</Button>
                    <Button variant="primary" className='rounded-md'>Save</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans">
          <Card className="bg-[#2f2f2f]">
            <CardHeader>
              <CardTitle>Plans</CardTitle>
              <CardDescription>Active plan and history</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-md border border-border/60 p-4 text-sm text-muted-foreground">
                No plans available.
              </div>
              <Button variant="outline">Create plan</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default ProgressClient