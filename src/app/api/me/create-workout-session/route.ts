import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function POST(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
        }
        const { completedExercises } = await req.json();
        // console.log("create-workout-session payload:", completedExercises);
        await prisma.workoutSession.createMany({
            data: completedExercises.map((exercise: any) => ({
                userId: userId,
                planId: exercise.planId,
                exerciseId: exercise.exerciseId,
                durationMin: exercise.durationMin,
                perceivedEffort: exercise.perceivedEffort,
                completedAt: exercise.completedAt ? new Date(exercise.completedAt) : undefined
            }))
        })
        return new Response(JSON.stringify({ success: true }), { status: 200 });
    } catch (error) {
        console.error(error)
        return new Response(JSON.stringify({ error: "Failed to create workout session" }), { status: 500 });
    }
}