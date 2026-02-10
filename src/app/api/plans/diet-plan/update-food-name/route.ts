import { DietPlan } from "@/constants/types";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { InputJsonValue } from "@prisma/client/runtime/client";

export async function POST(request: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new Response("Unauthorized", { status: 401 });
        }
        const { planId, dayName, mealIndex, foodIndex, foodName } = await request.json();
        const planIdNumber = typeof planId === "string" ? Number(planId) : planId;
        if (!planIdNumber || !dayName || !mealIndex || !foodIndex || !foodName) {
            return new Response("Invalid request", { status: 400 });
        }
        const plan = await prisma.plan.findFirst({
            where: { id: planIdNumber, userId },
        });
        if (!plan) {
            return new Response("Plan not found", { status: 404 });
        }
        const dietPlan = plan.dietPlan as unknown as DietPlan[];
        const updatedDietPlan = dietPlan.map((day) =>
            day.day === dayName ? { ...day, meals: day.meals.map((meal) => meal.index === mealIndex ? { ...meal, foods: meal.foods.map((food) => food.index === foodIndex ? { ...food, name: foodName } : food) } : meal) } : day
        );
        const updatedPlan = await prisma.plan.update({
            where: { id: planIdNumber, userId },
            data: { dietPlan: updatedDietPlan as unknown as InputJsonValue },
        });
        return new Response(JSON.stringify(updatedPlan), { status: 200 });
    } catch (error) {
        return new Response("Failed to update food name", { status: 500 });
    }
}   