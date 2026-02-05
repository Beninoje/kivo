import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function GET() {
    try {
        const {userId} = await auth();
        if(!userId){
            return new Response(JSON.stringify({error: "Unauthorized"}), {status: 401});
        }
        const plans = await prisma.plan.findMany({
            where: { userId },
            select: {
                id: true,
                name: true,
                workoutPlan: true,
                dietPlan: true,
            },
        });
        return new Response(JSON.stringify(plans), { status: 200 });
    } catch (error) {
        return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
    }
}