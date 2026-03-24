"use client"
import React, { useEffect, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { EffortLevel, FitnessProfile, Plan } from '@/generated/prisma/client';
import { toast } from 'sonner'
import useSWR, { mutate } from 'swr'
import { ArrowRight, ArrowRightIcon, MoreVertical, Pen, Check } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { addDays, isSameDay, isWithinInterval, startOfWeek } from 'date-fns'
import { Checkbox } from '@/components/ui/checkbox'

type WeightLog = {
  id: number;
  userId: string;
  weightKg: number;
  loggedAt: string;
}

type CalorieLog = {
  id: number;
  userId: string;
  calories: number;
  loggedAt: string;
}

type WorkoutSession = {
  id: number;
  userId: string;
  planId: number | null;
  exerciseId: string | null;
  completedAt: string;
  durationMin: number | null;
  perceivedEffort: number | null;
}

type Props = {
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    plans: Plan[];
    fitnessProfile: FitnessProfile | null;
    weightLogs?: WeightLog[];
    calorieLogs?: CalorieLog[];
    workoutSessions?: WorkoutSession[];
  } | null;
}

const ProgressClient = ({user}: Props) => {
  const dayName = new Date().toLocaleDateString("en-US", { weekday: "long" })
  const fetcher = (url: string) => fetch(url).then(res => res.json())
  const { data: userData, isLoading: isLoadingUserData } = useSWR("/api/me", fetcher, { fallbackData: user })
  const weightLogs = userData?.weightLogs ?? [];
  const calorieLogs = userData?.calorieLogs ?? [];
  const workoutSessions = userData?.workoutSessions ?? [];
  const plans = userData?.plans ?? [];
  const latestWeight = userData?.weightLogs?.[0]?.weightKg ?? userData?.fitnessProfile?.weightKg
  const [weightInput, setWeightInput] = React.useState(latestWeight ? String(latestWeight) : "")
  const [caloriesInput, setCaloriesInput] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false);
  const [isEditOpen, setIsEditOpen] = React.useState(false)
  const [editLogId, setEditLogId] = React.useState<number | null>(null)
  const [editWeightInput, setEditWeightInput] = React.useState("")
  const [editCaloriesInput, setEditCaloriesInput] = React.useState("")
  const [isAddOpen, setIsAddOpen] = React.useState(false)
  const [isAddCaloriesOpen, setIsAddCaloriesOpen] = React.useState(false)
  const [isEditCaloriesOpen, setIsEditCaloriesOpen] = React.useState(false)
  const [completedExercises, setCompletedExercises] = React.useState<Record<string, boolean>>({})
  const [workoutEffort, setWorkoutEffort] = React.useState<Record<string, string>>({})
  const [workoutMinutes, setWorkoutMinutes] = React.useState<Record<string, string>>({})

  const [completedWorkoutSessions, setCompletedWorkoutSessions] = React.useState<WorkoutSession[]>([])
  useEffect(() => {
    if (workoutSessions) {
      const start = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
      const end = addDays(start, 6); // Sunday
      setCompletedWorkoutSessions(workoutSessions.filter((session: WorkoutSession) =>
        isWithinInterval(new Date(session.completedAt), { start, end })
      ))
    }
  }, [workoutSessions])
  const router = useRouter();

  const handleAddWeightLog = async () => {
    try {
      setIsLoading(true);
      const weightNumber = Number(weightInput)
      const canAddWeightOnSameDay = userData?.weightLogs?.some((log:WeightLog)=> isSameDay(new Date(log.loggedAt), new Date()))
      if(canAddWeightOnSameDay) {
        toast.error("You can only add one weight log per day");
        return;
      }
      if(Number.isNaN(weightNumber) || weightNumber <= 0) {
        toast.error("Weight must be greater than 0");
        return;
      }
    const response = await fetch("/api/me/add-weight-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weight: weightNumber }),
    });
    if(response.ok) {
        toast.success("Weight log added successfully");
      const optimisticLog: WeightLog = {
        id: Date.now(),
        userId: userData?.id ?? "",
        weightKg: weightNumber,
        loggedAt: new Date().toISOString()
      }
      mutate("/api/me", (current: typeof userData) => {
        if (!current) return current
        return {
          ...current,
          weightLogs: [optimisticLog, ...(current.weightLogs ?? [])]
        }
      }, false)
      setWeightInput("")
      mutate("/api/me");
      router.refresh();
      setIsAddOpen(false)
    }
    } catch (error) {
      console.error(error);
      toast.error("Failed to add weight log");
    } finally {
      setIsLoading(false);
    }
    
  }

  const handleEditWeightLog = async () => {
    if (editLogId === null) return
    const weightNumber = Number(editWeightInput)
    if (Number.isNaN(weightNumber) || weightNumber <= 0) {
      toast.error("Weight must be greater than 0")
      return
    }
    try {
      setIsLoading(true)
      const response = await fetch("/api/me/update-weight-log", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editLogId, weight: weightNumber })
      })
      if (!response.ok) {
        throw new Error("Failed to update weight log")
      }
      mutate("/api/me", (current: typeof userData) => {
        if (!current) return current
        return {
          ...current,
          weightLogs: (current.weightLogs ?? []).map((log: WeightLog) =>
            log.id === editLogId ? { ...log, weightKg: weightNumber } : log
          )
        }
      }, false)
      setIsEditOpen(false)
      setEditLogId(null)
      setEditWeightInput("")
      mutate("/api/me")
      toast.success("Weight log updated")
    } catch (error) {
      toast.error("Failed to update weight log")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddCaloriesLog = async () => {
    try {
      setIsLoading(true)
      const caloriesNumber = parseInt(caloriesInput);
      if(Number.isNaN(caloriesNumber) || caloriesNumber <= 0) {
        toast.error("Calories must be greater than 0");
        return;
      }
      const response = await fetch("/api/me/add-calories-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calories: caloriesInput })
      })
      if(response.ok) {
        toast.success("Calories log added successfully")
        const optimisticLog: CalorieLog = {
            id: Date.now(),
            userId: userData?.id ?? "",
            calories: caloriesNumber,
            loggedAt: new Date().toISOString(),
          }
        mutate("/api/me", (current: typeof userData) => {
          if (!current) return current
          return {
            ...current,
            calorieLogs: [optimisticLog, ...(current.calorieLogs ?? [])]
          }
        }, false)
        setCaloriesInput("")
        mutate("/api/me");
        router.refresh();
        setIsAddCaloriesOpen(false)
      }
    } 
    catch (error) {
      console.error(error);
      toast.error("Failed to add calories log");
    } finally {
      setIsLoading(false);
    }
  }

  const handleEditCaloriesLog = async () => {
    if (editLogId === null) return
    const caloriesNumber = Number(editCaloriesInput)
    if (Number.isNaN(caloriesNumber) || caloriesNumber <= 0) {
      toast.error("Calories must be greater than 0")
      return
    }
    try {
      setIsLoading(true)
      const response = await fetch("/api/me/update-calories-log", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editLogId, calories: caloriesNumber })
      })
      if (!response.ok) {
        throw new Error("Failed to update calories log")
      }
      mutate("/api/me", (current: typeof userData) => {
        if (!current) return current
        return {
          ...current,
          calorieLogs: (current.calorieLogs ?? []).map((log: CalorieLog) =>
            log.id === editLogId ? { ...log, calories: caloriesNumber } : log
          )
        }
      }, false)
      setIsEditCaloriesOpen(false)
      setEditLogId(null)
      setEditCaloriesInput("")
      mutate("/api/me")
      toast.success("Calories log updated")
    } catch (error) {
      toast.error("Failed to update calories log")
    } finally {
      setIsLoading(false)
      setIsEditCaloriesOpen(false)
    }
  }


    const weeklyCalories = useMemo(() => {
    if (!calorieLogs) return 0;

    const start = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
    const end = addDays(start, 4); // Friday

    return calorieLogs
        .filter((log: CalorieLog) =>
        isWithinInterval(new Date(log.loggedAt), { start, end })
        )
        .reduce((acc: number, log: CalorieLog) => acc + log.calories, 0);

    }, [calorieLogs]);

    const weeklyWorkouts = useMemo(() => {
    if (!workoutSessions) return 0;

    const start = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
    const end = addDays(start, 6); // Sunday

    return workoutSessions.filter((session: WorkoutSession) =>
        isWithinInterval(new Date(session.completedAt), { start, end })
    ).length;
    }, [workoutSessions]);

    const handleSaveExercise = async (planId: number, exerciseId: string, durationMin: number, perceivedEffort: string) => {

        if(Number.isNaN(durationMin) || durationMin <= 0) {
            toast.error("Duration must be greater than 0")
            return
        }
        if(!perceivedEffort) {
            toast.error("Perceived effort is required")
            return
        }
        const currentDayName = new Date().toLocaleDateString("en-US", { weekday: "long" });
        const exerciseKey = `${planId}:${currentDayName}:${exerciseId}`;

        if (!completedExercises[exerciseKey]) {
            toast.error("Please check the exercise as completed to save.");
            return;
        }
        try {
            setIsLoading(true)
            const response = await fetch("/api/me/create-workout-session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    completedExercises: [
                        {
                            planId,
                            exerciseId,
                            durationMin: Number.isNaN(durationMin) ? null : durationMin,
                            perceivedEffort,
                            completedAt: new Date().toISOString()
                        }
                    ]
                })
            })
            if (!response.ok) {
                throw new Error("Failed to save exercise")
            }
            toast.success("Exercise saved")
            mutate("/api/me")
            router.refresh()
        } catch (error) {
            console.error(error)
            toast.error("Failed to save exercise")
        } finally {
            setIsLoading(false)
        }
    }

  return (
    <div className="h-full mx-auto max-w-7xl px-6 space-y-8 pb-10">
      <header className="pt-8">
        <h1 className="text-3xl font-semibold">Progress</h1>
        <p className="text-sm text-muted-foreground">Track workouts, weight, and nutrition over time.</p>
      </header>

      <section className="grid md:grid-cols-3 grid-cols-1 gap-4">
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
            <div className="text-3xl font-semibold">{isLoadingUserData ? "... " : latestWeight ? `${latestWeight} ` : "-- "}kg</div>
            <div className="text-xs text-muted-foreground">{isLoadingUserData ? "..." : weightLogs.length === 0 ? "No entries yet" : `Last logged: ${new Date(weightLogs[0].loggedAt).toLocaleDateString()}`}</div>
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
            <div className="text-3xl font-semibold">
              {isLoadingUserData ? "..." : `${weeklyWorkouts} completed`}
            </div>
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
            <div className="text-3xl font-semibold">{isLoadingUserData ? "..." : weeklyCalories} kcal</div>
            <div className="text-xs text-muted-foreground">{isLoadingUserData ? "..." : calorieLogs.length === 0 ? "No entries yet" : `Last logged: ${new Date(calorieLogs[0].loggedAt).toLocaleDateString()}`}</div>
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

              {isLoadingUserData ? (
                <div className="flex flex-col gap-3">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="w-full flex items-center justify-between py-1 animate-pulse"
                    >
                      <div className="flex items-center gap-2">
                        <div className="h-5 w-16 bg-zinc-700 rounded" />
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="h-3 w-20 bg-zinc-700 rounded" />
                        <div className="h-7 w-7 bg-zinc-700 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                weightLogs.map((log: WeightLog) => (
                  <div key={log.id} className="w-full flex items-center justify-between py-1 group">
                    <div className="flex items-center gap-2">
                      <span>{log.weightKg} kg</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-muted-foreground">
                        {new Date(log.loggedAt).toLocaleDateString()}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        onClick={() => {
                          setEditLogId(log.id);
                          setEditWeightInput(String(log.weightKg));
                          setIsEditOpen(true);
                        }}
                      >
                        <Pen className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
              <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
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
                      onChange={(e) => setWeightInput(e.target.value)}
                    />
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline" className='rounded-md'>Cancel</Button>
                    </DialogClose>
                    <Button
                      variant="primary"
                      className='rounded-md'
                      onClick={handleAddWeightLog}
                      disabled={isLoading}
                    >
                      {isLoading ? "Saving..." : "Save"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit weight log</DialogTitle>
                    <DialogDescription>Update your logged weight.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2">
                    <Input
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="e.g. 72.5"
                      value={editWeightInput}
                      onChange={(e) => setEditWeightInput(e.target.value)}
                    />
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline" className='rounded-md'>Cancel</Button>
                    </DialogClose>
                    <Button
                      variant="primary"
                      className='rounded-md'
                      onClick={handleEditWeightLog}
                      disabled={isLoading}
                    >
                      {isLoading ? "Saving..." : "Save"}
                    </Button>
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
            {isLoadingUserData ? (
                <div className="flex flex-col gap-3">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="w-full flex items-center justify-between py-1 animate-pulse"
                    >
                      <div className="flex items-center gap-2">
                        <div className="h-5 w-16 bg-zinc-700 rounded" />
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="h-3 w-20 bg-zinc-700 rounded" />
                        <div className="h-7 w-7 bg-zinc-700 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                calorieLogs.map((log: CalorieLog) => (
                  <div key={log.id} className="w-full flex items-center justify-between py-1 group">
                    <div className="flex items-center gap-2">
                      <span>{log.calories} calories</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-muted-foreground">
                        {new Date(log.loggedAt).toLocaleDateString()}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        onClick={() => {
                          setEditLogId(log.id);
                          setEditCaloriesInput(String(log.calories));
                          setIsEditCaloriesOpen(true);
                        }}
                      >
                        <Pen className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
              <Dialog open={isAddCaloriesOpen} onOpenChange={setIsAddCaloriesOpen}>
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
                      placeholder="e.g. 300"
                      value={caloriesInput}
                      onChange={(e) => setCaloriesInput(String(e.target.value))}
                    />
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline" className='rounded-md'>Cancel</Button>
                    </DialogClose>
                    <Button variant="primary" className='rounded-md' onClick={handleAddCaloriesLog} disabled={isLoading}>
                      {isLoading ? "Saving..." : "Save"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Dialog open={isEditCaloriesOpen} onOpenChange={setIsEditCaloriesOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit calorie log</DialogTitle>
                    <DialogDescription>Update your logged calories.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2">
                    <Input
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="e.g. 300"
                      value={editCaloriesInput}
                      onChange={(e) => setEditCaloriesInput(String(e.target.value))}
                    />
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline" className='rounded-md'>Cancel</Button>
                    </DialogClose>
                    <Button variant="primary" className='rounded-md' onClick={handleEditCaloriesLog} disabled={isLoading}>
                      {isLoading ? "Saving..." : "Save"}
                    </Button>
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
              {plans.length === 0 ? (
                <div className="rounded-md border border-border/60 p-4 text-sm text-muted-foreground">
                  No plans available.
                </div>
              ) : (
                plans.map((plan: Plan) => {
                  const workoutPlan = plan.workoutPlan as { day: string; exercises: { id: string; exercise: string; sets: number; reps: number }[] }[] | undefined
                  const todayPlan = workoutPlan?.find((day) => day.day === dayName)
                  return (
                    <div key={plan.id} className="rounded-md border border-border/60 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium">{plan.name}</div>
                          <div className="text-xs text-muted-foreground">Today: {dayName}</div>
                        </div>
                        <a
                          href={`/dashboard/plans/${plan.id}`}
                          className="inline-flex items-center gap-1 text-sm transition group hover:bg-accent hover:text-accent-foreground hover:shadow focus:outline-none rounded-md px-2 py-1 ghost-variant"
                          style={{}}
                        >
                          <ArrowRight className="size-4 transition-transform " />
                        </a>
                      </div>

                      {todayPlan?.exercises?.length ? (
                        <div className="space-y-2">
                          {todayPlan.exercises.map((exercise) => {
                            const key = `${plan.id}:${dayName}:${exercise.id}`
                            const start = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
                            const end = addDays(start, 6); // Sunday
                            const session = completedWorkoutSessions.find((session: WorkoutSession) => session.exerciseId === exercise.id && isWithinInterval(new Date(session.completedAt), { start, end }) && plan.id === session.planId)
                            return (
                              <div key={key} className="flex md:flex-row flex-col items-start md:items-center justify-between rounded-md border border-border/50 p-2 text-sm">
                                <div className="flex items-center gap-2">
                                  <Checkbox
                                    checked={session ? true : completedExercises[key] ?? false}
                                    onCheckedChange={() => {
                                      if (session) {
                                        toast.error("Exercise already completed");
                                        return;
                                      }
                                      setCompletedExercises((prev) => ({
                                        ...prev,
                                        [key]: !(prev[key] ?? false)
                                      }))
                                    }}
                                    className="h-4 w-4"
                                    id={key}
                                  />
                                  <div className="flex-1">
                                    <label htmlFor={key} className="font-medium cursor-pointer">
                                      {exercise.exercise}
                                    </label>
                                    <div className="text-xs text-muted-foreground">
                                      {exercise.sets} sets • {exercise.reps} reps
                                    </div>
                                  </div>

                                </div>
                                <div className="flex items-center gap-2 mt-2 md:mt-0">
                                  <Select
                                    value={session?.perceivedEffort ? String(session.perceivedEffort) : (workoutEffort[key] ?? "")}
                                    onValueChange={(value) => {
                                      if (session) return
                                      setWorkoutEffort((prev) => ({ ...prev, [key]: value }))
                                    }}
                                    disabled={session ? true : false}
                                  >
                                    <SelectTrigger className="h-8 w-28 text-xs">
                                      <SelectValue placeholder="Effort" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {["EASY", "MODERATE", "HARD", "MAX"].map((effort) => (
                                        <SelectItem key={effort} value={effort }>
                                          {effort}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <Input
                                    type="text"
                                    placeholder="0"
                                    disabled={session ? true : false}
                                    value={session?.durationMin ?? workoutMinutes[key] ?? ""}
                                    onChange={(e) => {
                                      if (session) return
                                      setWorkoutMinutes((prev) => ({ ...prev, [key]: e.target.value }))
                                    }}
                                    className="h-8 w-20 text-xs"
                                  />
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-8 p-0 rounded-md"
                                    onClick={() => handleSaveExercise(plan.id, exercise.id, Number(workoutMinutes[key]), workoutEffort[key])}
                                    disabled={isLoading || session ? true : false}
                                    aria-label="Save exercise"
                                  >
                                    {session ? (
                                      <Check className="h-4 w-4" />
                                    ) : (
                                      <Check className="h-4 w-4" />
                                    )}
                                  </Button>
                                </div>
                              </div>    
                            )
                          })}
                        </div>
                      ) : (
                        <div className="text-sm text-muted-foreground">No exercises for today.</div>
                      )}
                    </div>
                  )
                })
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default ProgressClient