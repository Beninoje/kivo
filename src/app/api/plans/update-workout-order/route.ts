import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import type { WorkoutPlan } from "@/constants/types";
import { InputJsonValue } from "@prisma/client/runtime/client";

type UpdateWorkoutOrderPayload = {
  planId: number | string;
  dayName: string;
  exercises: {
    id: string;
    exercise: string;
    sets: number;
    reps: number;
  }[];
};

export async function PUT(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { planId, dayName, exercises } =
      (await req.json()) as UpdateWorkoutOrderPayload;
    const planIdNumber = typeof planId === "string" ? Number(planId) : planId;

    if (!planIdNumber || !dayName || !Array.isArray(exercises)) {
      return new Response("Invalid request", { status: 400 });
    }

    const plan = await prisma.plan.findFirst({
      where: { id: planIdNumber, userId },
      select: { workoutPlan: true },
    });

    if (!plan) {
      return new Response("Plan not found", { status: 404 });
    }

    const workoutPlan = plan.workoutPlan as unknown as WorkoutPlan[];
    const updatedWorkoutPlan = workoutPlan.map((day) =>
      day.day === dayName
        ? {
            ...day,
            exercises,
          }
        : day
    );

    const updatedPlan = await prisma.plan.update({
      where: { id: planIdNumber, userId },
      data: { workoutPlan: updatedWorkoutPlan as unknown as InputJsonValue },
    });

    return new Response(JSON.stringify(updatedPlan), { status: 200 });
  } catch (error) {
    return new Response("Failed to update workout order", { status: 500 });
  }
}
