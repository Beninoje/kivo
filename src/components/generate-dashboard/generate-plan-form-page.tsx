"use client"
import React from 'react'
import { Card, CardContent } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Select, SelectItem, SelectContent, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { set } from 'zod';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent } from '../ui/dialog';
import { ProgressWithLabel } from '../ui/progress-with-label';
import { mutate } from 'swr';

type Props = {
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
};



const GenerateFormPlanClient = ({ user }: Props) => {
    const router = useRouter();
    const [errors, setErrors] = React.useState<FormErrors>({})
    const [loading, setLoading] = React.useState(false);
    const [progress, setProgress] = React.useState(0);
    const [form, setForm] = React.useState({
        age: "",
        heightCm: "",
        weightKg: "",
        sex: "",
        targetWeightKg: "",
        activityLevel: "",
        experience: "",
        primaryGoal: "",
        dietaryRestrictions: "NONE",
    })
    type FormErrors = Partial<Record<keyof typeof form, string>>
    const validate = () => {
        const newErrors: FormErrors = {}

        if (!form.age) newErrors.age = "Age is required"
        if (!form.heightCm) newErrors.heightCm = "Height is required"
        if (!form.weightKg) newErrors.weightKg = "Weight is required"
        if (!form.sex) newErrors.sex = "Sex is required"
        if (!form.targetWeightKg) newErrors.targetWeightKg = "Target weight is required"
        if (!form.activityLevel) newErrors.activityLevel = "Select activity level"
        if (!form.experience) newErrors.experience = "Select experience"
        if (!form.primaryGoal) newErrors.primaryGoal = "Select a goal"

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

  const update = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async(e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true);
    try {
        const response = await fetch('/api/plans/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({form}),
        })
        const data = await response.json()
        console.log("Data: "+data);
        mutate("/api/plans/get-all", (oldPlans: any[] = []) => {
            return [...oldPlans, data.plan]; // assuming your API returns the new plan object
        }, false); // false = don't revalidate immediately
        
        if(response.ok){
            toast.success("Plan generated successfully!")
            router.push(`/dashboard/plans/${data.plan.id}`);
        }
    } catch (error) {
        console.error(error);
        toast.error("An error occurred while generating the plan.")
    }finally{
        setLoading(false);
    }
    console.log(form)
  }
    React.useEffect(() => {
    if (loading) {
        const totalTime = 30_000; // 30 seconds
        const intervalTime = 700; // update every 0.5s
        const increments = totalTime / intervalTime; // number of steps
        const incrementValue = 95 / increments; // reach 95% by the end

        const interval = setInterval(() => {
        setProgress((p) => Math.min(p + incrementValue, 95));
        }, intervalTime);

        return () => clearInterval(interval);
    } else {
        setProgress(0);
    }
    }, [loading]);
    return (
   <div className="mx-auto max-w-3xl px-6 pb-10 pt-24 space-y-10">
      {/* Header */}
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Custom Plan Generation</h1>
        <p className="text-sm text-muted-foreground">
          Create a personalized workout/diet plan tailored to your goals.
        </p>
      </header>

        <Card className="relative overflow-hidden
            bg-linear-to-br from-zinc-900 via-zinc-800 to-zinc-900
            border border-zinc-700/50
            shadow-lg shadow-black/30"
        >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.15),transparent_60%)]" />
            <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Stats */}
                <div className="grid sm:grid-cols-3 grid-cols-1 gap-4">
                    <div className="space-y-2">
                        <Label>Age</Label>
                        <Input
                        type="number"
                        value={form.age}
                        onChange={(e) => update("age", e.target.value)}
                        
                        />
                        {errors.age && (
                            <p className="text-xs text-red-500">{errors.age}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label>Height (cm)</Label>
                        <Input
                        type="number"
                        value={form.heightCm}
                        onChange={(e) => update("heightCm", e.target.value)}
                        
                        />
                        {errors.heightCm && (
                            <p className="text-xs text-red-500">{errors.heightCm}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label>Weight (kg)</Label>
                        <Input
                        type="number"
                        value={form.weightKg}
                        onChange={(e) => update("weightKg", e.target.value)}
                        
                        />
                        {errors.weightKg && (
                            <p className="text-xs text-red-500">{errors.weightKg}</p>
                        )}
                    </div>
                </div>

                {/* Target weight */}
                <div className="space-y-2">
                    <Label>Target Weight</Label>
                    <Input
                        type="number"
                        value={form.targetWeightKg}
                        onChange={(e) => update("targetWeightKg", e.target.value)}
                        
                    />
                        {errors.targetWeightKg && (
                            <p className="text-xs text-red-500">{errors.targetWeightKg}</p>
                        )}
                </div>
                <div className="space-y-2">
                    <Label>Sex</Label>
                    <Select onValueChange={(v) => update("sex", v)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select sex" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="MALE">Male</SelectItem>
                        <SelectItem value="FEMALE">Female</SelectItem>
                    </SelectContent>
                    </Select>
                        {errors.sex && (
                            <p className="text-xs text-red-500">{errors.sex}</p>
                        )}
                </div>

                {/* Selects */}
                <div className="grid sm:grid-cols-2 grid-cols-1 gap-4">
                <div className="space-y-2">
                    <Label>Activity Level</Label>
                    <Select onValueChange={(v) => update("activityLevel", v)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="SEDENTARY">Sedentary</SelectItem>
                        <SelectItem value="LIGHT">Light</SelectItem>
                        <SelectItem value="MODERATE">Moderate</SelectItem>
                        <SelectItem value="VERY_ACTIVE">Very Active</SelectItem>
                        <SelectItem value="ATHLETE">Athlete</SelectItem>
                    </SelectContent>
                    </Select>
                    {errors.activityLevel && (
                        <p className="text-xs text-red-500">{errors.activityLevel}</p>
                    )}
                </div>

                <div className="space-y-2">
                    <Label>Experience</Label>
                    <Select onValueChange={(v) => update("experience", v)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select experience" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="BEGINNER">Beginner</SelectItem>
                        <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                        <SelectItem value="ADVANCED">Advanced</SelectItem>
                    </SelectContent>
                    </Select>
                    {errors.experience && (
                        <p className="text-xs text-red-500">{errors.experience}</p>
                    )}
                </div>
                </div>

                <div className="grid sm:grid-cols-2 grid-cols-1 gap-4">
                <div className="space-y-2">
                    <Label>Primary Goal</Label>
                    <Select onValueChange={(v) => update("primaryGoal", v)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select goal" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="FAT_LOSS">Fat Loss</SelectItem>
                        <SelectItem value="MUSCLE_GAIN">Muscle Gain</SelectItem>
                        <SelectItem value="STRENGTH">Strength</SelectItem>
                        <SelectItem value="ENDURANCE">Endurance</SelectItem>
                        <SelectItem value="RECOMPOSITION">Recomposition</SelectItem>
                        <SelectItem value="GENERAL_FITNESS">General Fitness</SelectItem>
                    </SelectContent>
                    </Select>
                    {errors.primaryGoal && (
                        <p className="text-xs text-red-500">{errors.primaryGoal}</p>
                    )}
                </div>

                <div className="space-y-2">
                    <Label>Dietary Restrictions</Label>
                    <Select
                    defaultValue="NONE"
                    onValueChange={(v) => update("dietaryRestrictions", v)}
                    >
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="NONE">None</SelectItem>
                        <SelectItem value="GLUTEN_FREE">Gluten Free</SelectItem>
                        <SelectItem value="DAIRY_FREE">Dairy Free</SelectItem>
                        <SelectItem value="LACTOSE_FREE">Lactose Free</SelectItem>
                        <SelectItem value="NUT_FREE">Nut Free</SelectItem>
                        <SelectItem value="KOSHER">Kosher</SelectItem>
                    </SelectContent>
                    </Select>
                </div>
                </div>

                {/* Submit */}
                <div className="pt-4">
                <Button type="submit" variant="primary" className="rounded-lg" disabled={loading}>
                    {loading ? "Generating..." : "Generate Plan"}
                </Button>
                </div>
            </form>
            </CardContent>
        </Card>
        <Dialog open={loading} >
            <DialogContent className="w-125  flex flex-col gap-4 text-center p-10 justify-around">
                <ProgressWithLabel progress={progress} />
                <p className='text-xs text-muted-foreground'>Please wait while your plan is being generated...</p>
            </DialogContent>
        </Dialog>
    </div>
  )
}

export default GenerateFormPlanClient