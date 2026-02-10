import type { DietPlan } from "@/constants/types";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { InputJsonValue } from "@prisma/client/runtime/client";

type AddMealPayload = {
  planId: number | string;
  dayName: string;
  mealName: string;
  foodId?: string;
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

    const { planId, dayName, mealName, foodId, foodName, quantity, unit } =
      (await request.json()) as AddMealPayload;
    const planIdNumber = typeof planId === "string" ? Number(planId) : planId;

    if (
      !planIdNumber ||
      !dayName ||
      !mealName ||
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
          meals: day.meals.map((meal) =>
            meal.name === mealName
              ? {
                  ...meal,
                  foods: [
                    ...meal.foods,
                    {
                      ...(foodId ? { id: foodId } : {}),
                      name: foodName,
                      quantity,
                      unit,
                    } as typeof meal.foods[number],
                  ],
                }
              : meal
          ),
        };
      }),
    };

    const updatedPlan = await prisma.plan.update({
      where: { id: planIdNumber, userId },
      data: { dietPlan: updatedDietPlan as unknown as InputJsonValue },
    });

    return new Response(JSON.stringify(updatedPlan), { status: 200 });
  } catch (error) {
    return new Response("Failed to add meal", { status: 500 });
  }
}
