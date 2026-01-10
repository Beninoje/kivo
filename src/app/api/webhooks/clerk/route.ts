import { prisma } from "@/lib/prisma" 
import { headers } from "next/headers"; 
import { Webhook } from "svix"; 
export async function POST(req:Request){ 
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET; 
    if (!WEBHOOK_SECRET) { 
        return new Response("Webhook secret missing", { status: 500 }); 
    } 
    const payload = await req.text(); 
    const headerList = await headers(); 
    const svixHeaders = { 
        "svix-id": headerList.get("svix-id")!, 
        "svix-timestamp": headerList.get("svix-timestamp")!, 
        "svix-signature": headerList.get("svix-signature")!, 
    } 
        let event:any; 
        try { 
            const wh = new Webhook(WEBHOOK_SECRET); 
            event = wh.verify(payload, svixHeaders); 
        } catch (err) { 
            console.error("Webhook verification failed", err); 
            return new Response("Invalid signature", { status: 400 }); 
        } 
        if(event.type === "user.created"){ 
            const user = event.data; 
            const email = user.email_addresses?.[0]?.email_address || ""; 
            await prisma.user.upsert({ 
                where: { 
                    clerkId: user.id 
                }, 
                update: {}, 
                create: { 
                    clerkId: user.id, email: email, firstName: user.first_name || "", lastName: user.last_name || "", 
                } 
            }) 
        } 
        return new Response("Webhook received", { status: 200 }); 
    }