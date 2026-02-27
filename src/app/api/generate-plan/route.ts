import { generateValidatedAIOutput } from "@/lib/helpers/aiHelper";
import { attachIdsToPlan } from "@/lib/helpers/attachIdToPlan";
import { prompt } from "@/lib/helpers/prompt";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import OpenAI from "openai";


export async function POST(request: Request) {
    const { conversation  } = await request.json();
    const {userId} = await auth();
    if(!userId){
        return new Response(JSON.stringify({error: "Unauthorized"}), {status: 401});
    }
    try {
        const openai = new OpenAI({
            baseURL: "https://openrouter.ai/api/v1",
            apiKey: process.env.OPENROUTER_API_KEY || "",
        });

        const messages = [
            {
                role: "system",
                content: prompt
            },
            {
                role: "user",
                content: conversation
            }
        ]

        const aiOutput = await generateValidatedAIOutput(openai, messages);
        const aiOutputWithIds = attachIdsToPlan(aiOutput);
        console.log("Parsed AI Output:", aiOutput);
        await prisma.fitnessProfile.upsert({
            where: { userId },
            update: aiOutputWithIds.fitnessProfile,
            create: { ...aiOutputWithIds.fitnessProfile, userId },
          });
          
          const createdPlan = await prisma.plan.create({
            data: {
              name: aiOutputWithIds.planName,
              workoutPlan: aiOutputWithIds.workoutPlan,
              dietPlan: aiOutputWithIds.dietPlan,
              userId,
            },
          });
        return new Response(JSON.stringify({ success: true, planId: createdPlan.id }), { status: 200 });
    } catch (error) {
       console.error(error);
        return new Response(JSON.stringify({ error: "Failed to process conversation" }), { status: 500 }); 
    }
    
}