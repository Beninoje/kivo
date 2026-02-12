"use client"
import React from 'react'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { CalorieLog, FitnessProfile, Plan } from '@/generated/prisma/client';
import { toast } from 'sonner'
import useSWR, { mutate } from 'swr'
import { MoreVertical, Pen } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { isSameDay } from 'date-fns'

type WeightLog = {
  id: number;
  userId: string;
  weightKg: number;
  loggedAt: string;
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
  } | null;
}

const ProgressClient = ({user}: Props) => {
  const fetcher = (url: string) => fetch(url).then(res => res.json())
  const { data: userData } = useSWR("/api/me", fetcher, { fallbackData: user })
  const weightLogs = userData?.weightLogs ?? [];
  const latestWeight = userData?.weightLogs?.[0]?.weightKg ?? userData?.fitnessProfile?.weightKg
  const [weightInput, setWeightInput] = React.useState(latestWeight ? String(latestWeight) : "")
  const [caloriesInput, setCaloriesInput] = React.useState(0)
  const [isLoading, setIsLoading] = React.useState(false);
  const [isEditOpen, setIsEditOpen] = React.useState(false)
  const [editLogId, setEditLogId] = React.useState<number | null>(null)
  const [editWeightInput, setEditWeightInput] = React.useState("")
  const [isAddOpen, setIsAddOpen] = React.useState(false)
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
            <div className="text-3xl font-semibold">{latestWeight ? `${latestWeight} kg` : "-- kg"}</div>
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

              {userData?.weightLogs?.map((log: WeightLog) => (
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
            ))}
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