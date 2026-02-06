"use client"
import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, ChevronDownIcon, Grip, GripVerticalIcon, Plus, Trash } from 'lucide-react'
import { formatDateLong } from '@/utils/date'
import { useRouter } from 'next/navigation'
import { PlanProps } from '@/constants/types'
import { Input } from '@/components/ui/input'
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd'
import { CustomCollapsible } from '@/components/ui/custom-collapsible'
const EditPlanUI = ({plan}: PlanProps) => {
    const [workoutPlan, setWorkoutPlan] = React.useState(plan.workoutPlan)

    const onDragEnd = (result: any) => {
    console.log("Drag result:", result)  // <-- add this line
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
                            {workoutPlan.map((day) => (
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
                                                <Button className='px-2 rounded-sm' variant="alert">
                                                    <Trash className='w-3 h-3 text-red-400'/>
                                                </Button>
                                            </div>
                                                </div>
                                            </li>
                                            )}
                                        </Draggable>
                                        ))}
                                        {provided.placeholder}

                                        <li className="flex items-center justify-between gap-2 rounded-lg transition bg-background/10 px-2">
                                            <Button variant="ghost" className="cursor-pointer px-2 rounded-sm">
                                                    <Plus className="w-4 h-4" />
                                            </Button>
                                            <div className="flex flex-1 justify-between items-center px-4 py-2 text-sm rounded-lg transition group-hover:bg-accent/30">
                                                <Input
                                                    // value={exercise.exercise}
                                                    placeholder="Add Exercise"
                                                    onMouseDown={(e) => e.stopPropagation()}
                                                    onTouchStart={(e) => e.stopPropagation()}
                                                    className="h-8 w-3/4 px-2 border border-transparent bg-transparent text-sm focus:border-border focus:bg-background focus:ring-0 hover:border-border/50 transition"
                                                />
                                            </div>
                                            <div className="flex items-center justify-end gap-2 w-1/4">
                                                <div className="flex items-center gap-1 rounded-md bg-blue-800/70 px-2 py-1">
                                                    <Input
                                                    // value={exercise.sets}
                                                    type="number"
                                                    placeholder='0'
                                                    className="w-11 h-8 bg-transparent border-0 text-xs text-blue-100 text-right focus:ring-0"
                                                    />
                                                    <span className="text-xs text-blue-200">SETS</span>
                                                </div>
                                                <div className="flex items-center gap-1 rounded-md bg-blue-500/80 px-2 py-1">
                                                    <Input
                                                    // value={exercise.reps}
                                                    placeholder='0'
                                                    type="number"
                                                    className="w-11 h-8 bg-transparent border-0 text-xs text-blue-50 text-right focus:ring-0"
                                                    />
                                                    <span className="text-xs text-blue-100">REPS</span>
                                                </div>
                                            </div>
                                            <div className="">
                                                <Button className='px-2  rounded-sm' variant="alert">
                                                    <Trash className='w-4! h-4! text-red-400'/>
                                                </Button>
                                            </div>
                                        </li>

                                    </ul>
                                    )}
                                </Droppable>
                                </CustomCollapsible>
                            ))}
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