import { AIOutput } from "@/utils/schema";
import { DietDay, DietPlanDays, Food, Meals, WorkoutDay } from "@/constants/types";
export const attachIdsToPlan = (aiOutput: AIOutput): AIOutput => {
    const dayMap: Record<string, string> = {
      Monday: "mon",
      Tuesday: "tue",
      Wednesday: "wed",
      Thursday: "thu",
      Friday: "fri",
    };
  
    const mealMap: Record<string, string> = {
      Breakfast: "bre",
      Lunch: "lun",
      Dinner: "din",
    };
  
    // Attach workout IDs
    const workoutPlanWithIds = aiOutput.workoutPlan.map((day: WorkoutDay) => {
      const prefix = dayMap[day.day];
  
      return {
        ...day,
        exercises: day.exercises.map((exercise, index) => ({
          ...exercise,
          id: `${prefix}-${index + 1}`,
        })),
      };
    });
  
    // Attach diet IDs
    const dietPlanWithIds = {
      ...aiOutput.dietPlan,
      days: aiOutput.dietPlan.days.map((day: DietPlanDays) => {
        const dayPrefix = dayMap[day.day];
  
        return {
          ...day,
          meals: day.meals.map((meal: Meals) => {
            const mealPrefix = mealMap[meal.name];
  
            return {
              ...meal,
              foods: meal.foods.map((food: Food, index: number) => ({
                ...food,
                id: `${dayPrefix}-${mealPrefix}-${index + 1}`,
              })),
            };
          }),
        };
      }),
    };
  
    return {
      ...aiOutput,
      workoutPlan: workoutPlanWithIds,
      dietPlan: dietPlanWithIds,
    };
  };
  