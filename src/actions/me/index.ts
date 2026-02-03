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
                plans:true
            }
        });
        return user;
    } catch (error) {
        console.error("Failed to fetch current user:", error);
    }
}