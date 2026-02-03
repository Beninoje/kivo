import { generateValidatedAIOutput } from "@/lib/helpers/aiHelper";
import { prompt } from "@/lib/helpers/prompt";
import { prisma } from "@/lib/prisma";
import OpenAI from "openai";


export async function POST(request: Request) {
    const { conversation, userId  } = await request.json();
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

        console.log("Parsed AI Output:", aiOutput);
        await prisma.fitnessProfile.upsert({
            where:{userId:userId},
            update:aiOutput.fitnessProfile,
            create:{...aiOutput.fitnessProfile, userId:userId}
        })
        await prisma.plan.create({
            data:{
                name: aiOutput.planName,
                workoutPlan: aiOutput.workoutPlan,
                dietPlan: aiOutput.dietPlan,
                userId: userId
            }
        })
        return new Response(JSON.stringify({ success: true }), { status: 200 });
    } catch (error) {
       console.error(error);
        return new Response(JSON.stringify({ error: "Failed to process conversation" }), { status: 500 }); 
    }
    
}