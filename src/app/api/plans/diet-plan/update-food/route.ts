import type { DietPlan } from "@/constants/types";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { InputJsonValue } from "@prisma/client/runtime/client";

type UpdateFoodPayload = {
  planId: number | string;
  dayName: string;
  mealIndex: number;
  foodIndex: number;
  foodName: string;
  quantity: number;
  unit: string;
};

export async function PUT(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { planId, dayName, mealIndex, foodIndex, foodName, quantity, unit } =
      (await request.json()) as UpdateFoodPayload;
    const planIdNumber = typeof planId === "string" ? Number(planId) : planId;

    if (
      !planIdNumber ||
      !dayName ||
      !Number.isInteger(mealIndex) ||
      !Number.isInteger(foodIndex) ||
      !foodName ||
      typeof quantity !== "number" ||
      !unit
    ) {
      return new Response("Invalid request", { status: 400 });
    }

    const plan = await prisma.plan.findFirst({
      where: { id: planIdNumber, userId },
      select: { dietPlan: true },
    });

    if (!plan) {
      return new Response("Plan not found", { status: 404 });
    }

    const dietPlan = plan.dietPlan as unknown as DietPlan;
    const updatedDietPlan: DietPlan = {
      ...dietPlan,
      days: dietPlan.days.map((day) => {
        if (day.day !== dayName) return day;
        return {
          ...day,
          meals: day.meals.map((meal, mIndex) => {
            if (mIndex !== mealIndex) return meal;
            return {
              ...meal,
              foods: meal.foods.map((food, fIndex) =>
                fIndex === foodIndex
                  ? { ...food, name: foodName, quantity, unit }
                  : food
              ),
            };
          }),
        };
      }),
    };

    const updatedPlan = await prisma.plan.update({
      where: { id: planIdNumber, userId },
      data: { dietPlan: updatedDietPlan as unknown as InputJsonValue },
    });

    return new Response(JSON.stringify(updatedPlan), { status: 200 });
  } catch (error) {
    return new Response("Failed to update food", { status: 500 });
  }
}
