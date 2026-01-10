import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export const createContext = async () => {
    const { userId } = await auth();
    
    return {
        prisma,
        clerkUserId: userId,
    };
}
export type Context = Awaited<ReturnType<typeof createContext>>;