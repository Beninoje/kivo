import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function DELETE(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new Response("Unauthorized", { status: 401 });
        }
        const { planId } = await req.json();
        await prisma.plan.delete({
            where: { id: planId, userId: userId },
        });
        return new Response("Plan deleted successfully", { status: 200 });
    }
    catch (error) {
        return new Response("Failed to delete plan", { status: 500 });
    }
}