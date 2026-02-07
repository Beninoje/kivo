"use client"
import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, ChevronDownIcon, Grip, GripVerticalIcon, Plus, RefreshCcw, Trash } from 'lucide-react'
import { formatDateLong } from '@/utils/date'
import { useRouter } from 'next/navigation'
import { PlanProps, WorkoutPlan } from '@/constants/types'
import { Input } from '@/components/ui/input'
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd'
import { CustomCollapsible } from '@/components/ui/custom-collapsible'
import { toast } from 'sonner'
import { da } from 'date-fns/locale'

type Exercise = {
  id: string
  exercise: string
  sets: string
  reps: string
}
type NewExercise = {
    exercise: string
    sets: string
    reps: string
}
type DayPlan = {
    day: string
    exercises: Exercise[]
}
type FormErrors = {
  workoutPlan?: string
}

const EditPlanUI = ({plan}: PlanProps) => {
    const [workoutPlan, setWorkoutPlan] = React.useState(plan.workoutPlan)
    const [errors, setErrors] = React.useState<FormErrors>({})

    const [mondayDraft, setMondayDraft] = React.useState({ exercise: "", sets: "", reps: "" })
    const [tuesdayDraft, setTuesdayDraft] = React.useState({ exercise: "", sets: "", reps: "" })
    const [wednesdayDraft, setWednesdayDraft] = React.useState({ exercise: "", sets: "", reps: "" })
    const [thursdayDraft, setThursdayDraft] = React.useState({ exercise: "", sets: "", reps: "" })
    const [fridayDraft, setFridayDraft] = React.useState({ exercise: "", sets: "", reps: "" })


    const [newWorkoutPlan, setNewWorkoutPlan] = React.useState<DayPlan[]>([
        { day: "Monday", exercises: [] },
        { day: "Tuesday", exercises: [] },
        { day: "Wednesday", exercises: [] },
        { day: "Thursday", exercises: [] },
        { day: "Friday", exercises: [] },
    ])
    const getDraft = (day: string) => {
    switch(day) {
        case "Monday": return mondayDraft
        case "Tuesday": return tuesdayDraft
        case "Wednesday": return wednesdayDraft
        case "Thursday": return thursdayDraft
        case "Friday": return fridayDraft
        default: return { exercise: "", sets: "", reps: "" }
    }
    }

    const setDraft = (day: string, draft: { exercise: string; sets: string; reps: string }) => {
    switch(day) {
        case "Monday": setMondayDraft(draft); break
        case "Tuesday": setTuesdayDraft(draft); break
        case "Wednesday": setWednesdayDraft(draft); break
        case "Thursday": setThursdayDraft(draft); break
        case "Friday": setFridayDraft(draft); break
    }
    }

    const addExerciseToDay = (day: string) => {
        let draft
        switch(day) {
            case "Monday": draft = mondayDraft; break;
            case "Tuesday": draft = tuesdayDraft; break;
            case "Wednesday": draft = wednesdayDraft; break;
            case "Thursday": draft = thursdayDraft; break;
            case "Friday": draft = fridayDraft; break;
            default: return;
        }

        if(draft.exercise === "" || draft.sets === "" || draft.reps === "") {
            toast.error("Please fill out all exercise fields before adding.")
            return
        }

        setWorkoutPlan(prev =>
            prev.map(d =>
            d.day === day
                ? {
                    ...d,
                    exercises: [
                    ...d.exercises,
                    { id: crypto.randomUUID(), exercise: draft.exercise, sets: Number(draft.sets), reps: Number(draft.reps) }
                    ]
                }
                : d
            )
        )
        toast.success("Exercise added to " + day)

        switch(day) {
            case "Monday": setMondayDraft({ exercise: "", sets: "", reps: "" }); break;
            case "Tuesday": setTuesdayDraft({ exercise: "", sets: "", reps: "" }); break;
            case "Wednesday": setWednesdayDraft({ exercise: "", sets: "", reps: "" }); break;
            case "Thursday": setThursdayDraft({ exercise: "", sets: "", reps: "" }); break;
            case "Friday": setFridayDraft({ exercise: "", sets: "", reps: "" }); break;
        }
    }

    const removeExerciseFromDay = (dayName: string, exerciseId: string) => {
        setWorkoutPlan(prev => prev.map(day => 
            day.day === dayName
            ? { 
                ...day, 
                exercises: day.exercises.filter(ex => ex.id !== exerciseId)
            }
            : day
        ))
    }


    const onDragEnd = (result: any) => {
    const { source, destination } = result;

    if (!destination) {
        console.log("Dropped outside");
        return;
    }
    if (source.droppableId !== destination.droppableId) {
        console.log("Dropped in a different day (cross-day drag) - currently ignored");
        return;
    }

    setWorkoutPlan((prev) =>
        prev.map((day) => {
            if (day.day !== source.droppableId) return day;

            const items = Array.from(day.exercises);
            const [moved] = items.splice(source.index, 1);
            items.splice(destination.index, 0, moved);

            return { ...day, exercises: items };
        })
    );
    };


  return (
     <div className='h-full mx-auto max-w-7xl px-6 space-y-10'>
      <div className="pt-10">
        <header className='w-full text-left'>
          <h1 className='text-3xl font-semibold'>Plan: {plan.name}</h1>
          <p className='text-muted-foreground text-sm'>Created at: {formatDateLong(plan.createdAt)}</p>
        </header>
        </div>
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
                        <DragDropContext onDragEnd={onDragEnd}>
                            {workoutPlan.map((day) => {
    const draft = getDraft(day.day) // use the correct draft

    return (
        <CustomCollapsible
            key={day.day}
            title={day.day}
            extraLabel={`${day.exercises.length} EXERCISES`}
        >
            <Droppable droppableId={day.day}>
                {(provided) => (
                    <ul
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className="flex flex-col gap-2 mt-2"
                    >
                        {day.exercises.map((exercise, index) => (
                            <Draggable key={exercise.id} draggableId={`exercise-${exercise.id}`} index={index}>
                                {(provided) => (
                                    <li
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        style={{ ...provided.draggableProps.style }}
                                        className="flex items-center justify-between gap-2 rounded-lg transition group px-2"
                                    >
                                        <div {...provided.dragHandleProps} className="cursor-grab px-2">
                                            <GripVerticalIcon className="w-4 h-4" />
                                        </div>
                                        <div className="flex flex-1 justify-between items-center px-4 py-2 text-sm rounded-lg transition group-hover:bg-accent/30">
                                            <Input
                                                value={exercise.exercise}
                                                className="h-8 w-3/4 px-2 border border-transparent bg-transparent text-sm focus:border-border focus:bg-background focus:ring-0 hover:border-border/50 transition"
                                            />
                                        </div>
                                        <div className="flex items-center justify-end gap-2 w-1/4">
                                            <div className="flex items-center gap-1 rounded-md bg-blue-800/70 px-2 py-1">
                                                <Input
                                                    value={exercise.sets}
                                                    type="number"
                                                    className="w-11 h-8 bg-transparent border-0 text-xs text-blue-100 text-right focus:ring-0"
                                                />
                                                <span className="text-xs text-blue-200">SETS</span>
                                            </div>
                                            <div className="flex items-center gap-1 rounded-md bg-blue-500/80 px-2 py-1">
                                                <Input
                                                    value={exercise.reps}
                                                    type="number"
                                                    className="w-11 h-8 bg-transparent border-0 text-xs text-blue-50 text-right focus:ring-0"
                                                />
                                                <span className="text-xs text-blue-100">REPS</span>
                                            </div>
                                            <div className="">
                                                <Button className='px-2 rounded-sm' variant="alert" onClick={() =>{ 
                                                        removeExerciseFromDay(day.day, exercise.id)
                                                        toast.success("Exercise removed from " + day.day)
                                                    }}>
                                                    <Trash className='w-3 h-3 text-red-400' />
                                                </Button>
                                            </div>
                                        </div>
                                    </li>
                                )}
                            </Draggable>
                        ))}
                                {provided.placeholder}
                                    <li className="flex items-center justify-between gap-2 rounded-lg transition group px-2">
                                        <Button variant="ghost" className="cursor-pointer px-2 rounded-sm" onClick={() => addExerciseToDay(day.day)}>
                                            <Plus className="w-4 h-4" />
                                        </Button>
                                        <div className="flex flex-1 justify-between items-center px-4 py-2 text-sm rounded-lg transition group-hover:bg-accent/30">
                                            <Input
                                                value={draft.exercise}
                                                onChange={(e) => setDraft(day.day, { ...draft, exercise: e.target.value })}
                                                placeholder="Add Exercise"
                                                onMouseDown={(e) => e.stopPropagation()}
                                                onTouchStart={(e) => e.stopPropagation()}
                                                className="h-8 w-3/4 px-2 border border-transparent bg-transparent text-sm focus:border-border focus:bg-background focus:ring-0 hover:border-border/50 transition"
                                            />
                                        </div>
                                        <div className="flex items-center justify-end gap-2 w-1/4">
                                            <div className="flex items-center gap-1 rounded-md bg-blue-800/70 px-2 py-1">
                                                <Input
                                                    value={draft.sets}
                                                    onChange={(e) => setDraft(day.day, { ...draft, sets: e.target.value })}
                                                    type="number"
                                                    placeholder='0'
                                                    className="w-11 h-8 bg-transparent border-0 text-xs text-blue-100 text-right focus:ring-0"
                                                />
                                                <span className="text-xs text-blue-200">SETS</span>
                                            </div>
                                            <div className="flex items-center gap-1 rounded-md bg-blue-500/80 px-2 py-1">
                                                <Input
                                                    value={draft.reps}
                                                    onChange={(e) => setDraft(day.day, { ...draft, reps: e.target.value })}
                                                    placeholder='0'
                                                    type="number"
                                                    className="w-11 h-8 bg-transparent border-0 text-xs text-blue-50 text-right focus:ring-0"
                                                />
                                                <span className="text-xs text-blue-100">REPS</span>
                                            </div>
                                        </div>
                                        <div className="">
                                            <Button className='px-2 rounded-sm' variant="outline" onClick={() => setDraft(day.day, { exercise: "", sets: "", reps: "" })}>
                                                <RefreshCcw className='w-4 h-4 text-white'/>
                                            </Button>
                                        </div>
                                    </li>

                                        </ul>
                                    )}
                                    </Droppable>
                                </CustomCollapsible>
                                )
                            })}
                        </DragDropContext>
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
  )
}

export default EditPlanUI