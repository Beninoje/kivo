import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function GET(req:Request){ 
    try {
        const {userId} = await auth();
        if(!userId){
            return new Response(JSON.stringify({error:"Unauthorized"}), {status:401});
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
        if (!user) {
            return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });
        }
        const workoutSessions = await prisma.workoutSession.findMany({
            where: { userId },
            orderBy: { completedAt: "desc" }
        });

        return new Response(JSON.stringify({ ...user, workoutSessions }), { status: 200 });
    } catch (error) {
        console.error(error);
        return new Response(JSON.stringify({ error: "Failed to fetch user" }), { status: 500 });
    }
}