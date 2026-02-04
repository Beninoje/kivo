import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function POST(req:Request){ 
    try {
        const { userId } = await auth();
        if (!userId) {
            return new Response("Unauthorized", { status: 401 });
        }
        const { planId, name } = await req.json();

        const updatedPlan = await prisma.plan.update({
            where: { id: planId, userId: userId },
            data: { name: name },
        });
        return new Response(JSON.stringify(updatedPlan), { status: 200 });
    } catch (error) {
        return new Response("Failed to update plan", { status: 500 });
    }
} 