import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export const getCurrentUser = async () => {

    try {
        const {userId} = await auth();
        if(!userId){
            throw new Error("Unauthorized");
        }
        const user = await prisma.user.findUnique({
            where:{clerkId:userId},
            include:{
                fitnessProfile:true,
                plans:true,
                weightLogs: {
                    orderBy: { loggedAt: "desc" }
                },
                calorieLogs: {
                    orderBy: { loggedAt: "desc" }
                }
            }
        });
        const workoutSessions = await prisma.workoutSession.findMany({
            where: { userId },
            orderBy: { completedAt: "desc" }
        });
        return { ...user, workoutSessions };
    } catch (error) {
        console.error("Failed to fetch current user:", error);
    }
}