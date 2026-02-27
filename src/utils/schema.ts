import { z } from "zod";

const workoutIdRegex = /^(mon|tue|wed|thu|fri)-\d+$/;
const foodIdRegex = /^(mon|tue|wed|thu|fri)-(bre|lun|din)-\d+$/;


const foodSchema = z.object({
  id: z.string().regex(foodIdRegex),
  name: z.string(),
  quantity: z.number(),
  unit: z.enum(["grams", "ml", "pieces", "cups", "tbsp", "tsp", "scoops"]),
});

const mealSchema = z.object({
  name: z.enum(["Breakfast", "Lunch", "Dinner"]),
  foods: z.array(foodSchema).min(2),
});

const dietDaySchema = z.object({
  day: z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]),
  meals: z.array(mealSchema).length(3),
});

const exerciseSchema  = z.object({
  id: z.string().regex(workoutIdRegex),
  exercise: z.string(),
  sets: z.number(),
  reps: z.number()
});

const workoutDaySchema = z.object({
  day: z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]),
  exercises: z.array(exerciseSchema).min(1)
});

export const aiOutputSchema = z.object({
  planName: z.string(),

  fitnessProfile: z.object({
    age: z.number(),
    heightCm: z.number(),
    weightKg: z.number(),
    sex: z.enum(["MALE", "FEMALE"]),
    activityLevel: z.enum(["SEDENTARY", "LIGHT", "MODERATE", "VERY_ACTIVE", "ATHLETE"]),
    experience: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
    primaryGoal: z.enum(["FAT_LOSS", "MUSCLE_GAIN", "STRENGTH", "ENDURANCE", "RECOMPOSITION", "GENERAL_FITNESS"]),
    targetWeightKg: z.number().nullable(),
    dietaryRestrictions: z.enum(["NONE", "KOSHER", "GLUTEN_FREE", "LACTOSE_FREE", "DAIRY_FREE", "NUT_FREE", "EGG_FREE", "SOY_FREE", "SHELLFISH_FREE"])
  }),

  workoutPlan: z.array(workoutDaySchema).length(5),

  dietPlan: z.object({
    calorieGoal: z.number(),
    days: z.array(dietDaySchema).length(5)
  })
});

export type AIOutput = z.infer<typeof aiOutputSchema>;