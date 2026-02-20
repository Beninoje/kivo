export interface DietDay {
    day:string;
    exercises: {
        id:string;
        exercise: string;
        sets: number;
        reps: number;
    }[];
}
export interface WorkoutPlan{
  workoutPlan: WorkoutDay[];
}
export interface WorkoutDay {
    day:string;
    exercises: {
        id:string;
        exercise: string;
        sets: number;
        reps: number;
    }[];
}
type NewExercise = {
  exercise: string
  sets: string
  reps: string
}
export interface DietPlan {
    calorieGoal:number;
    days:DietPlanDays[];
}
export interface DietPlanDays {
    day:string;
    meals:Meals[];
}
export interface Food {
  id: string;
  name: string;
  unit: string;
  quantity: number;
}

export interface Meals {
  name: string;
  foods: Food[];
}
export type PlanProps = {
  plan: {
    id: number;
    name: string;
    createdAt: Date;
    workoutPlan: WorkoutPlan[];
    dietPlan: DietPlan;
  };
}
export type Plan = {
  id: number;
  name: string;
  createdAt: Date;
  workoutPlan: WorkoutPlan[];
  dietPlan: DietPlan;
}

// KIVO CHAT BOT TYPES
type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

declare module "react-markdown";