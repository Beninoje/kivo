import { prisma } from "@/lib/prisma"

export async function POST(req:Request){
    try {
        const body = await req.json()
        const { firstName, lastName, email, clerkId } = body

        if(!firstName || !lastName || !email || !clerkId){
            return new Response("Missing required fields", { status: 400 })
        }
        const createdUser = await prisma.user.create({
            data: {
                firstName,
                lastName,
                email,
                clerkId
            }
        })
        return new Response(JSON.stringify(createdUser), { status: 201 })
    } catch (error) {
        return new Response(JSON.stringify({ error: "Failed to create user" }), { status: 500 })
    }
}