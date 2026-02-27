import { generateValidatedAIOutput } from "@/lib/helpers/aiHelper";
import { attachIdsToPlan } from "@/lib/helpers/attachIdToPlan";
import { prompt } from "@/lib/helpers/prompt";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import OpenAI from "openai";

export async function POST(req:Request){ 
    try {
        const {userId} = await auth();
        if(!userId){
            return new Response(JSON.stringify({error: "Unauthorized"}), {status: 401});
        }

        const body = await req.json();
        const form = body?.form ?? body ?? {};

        const age = Number(form.age);
        const heightCm = Number(form.heightCm);
        const weightKg = Number(form.weightKg);
        const targetWeightKg = form.targetWeightKg === "" || form.targetWeightKg === null || form.targetWeightKg === undefined
            ? null
            : Number(form.targetWeightKg);
        const activityLevel = form.activityLevel;
        const sex = form.sex;
        const experience = form.experience;
        const primaryGoal = form.primaryGoal;
        const dietaryRestrictions = form.dietaryRestrictions ?? "NONE";

        if (
            !Number.isFinite(age) ||
            !Number.isFinite(heightCm) ||
            !Number.isFinite(weightKg) ||
            (targetWeightKg !== null && !Number.isFinite(targetWeightKg)) ||
            !sex
        ) {
            return new Response(JSON.stringify({ error: "Invalid numeric inputs" }), { status: 400 });
        }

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
                content: `User data (use these exact values in fitnessProfile):
{
  "age": ${age},
  "heightCm": ${heightCm},
  "weightKg": ${weightKg},
  "sex": "${sex}",
  "targetWeightKg": ${targetWeightKg === null ? "null" : targetWeightKg},
  "activityLevel": "${activityLevel}",
  "experience": "${experience}",
  "primaryGoal": "${primaryGoal}",
  "dietaryRestrictions": "${dietaryRestrictions}"
}`
            }
        ];

        const aiOutput = await generateValidatedAIOutput(openai, messages);
        const aiOutputWithIds = attachIdsToPlan(aiOutput);

        await prisma.fitnessProfile.upsert({
            where: { userId },
            update: aiOutputWithIds.fitnessProfile,
            create: { ...aiOutputWithIds.fitnessProfile, userId },
        });

        const newPlan = await prisma.plan.create({
            data:{
                name: aiOutputWithIds.planName,
                workoutPlan: aiOutputWithIds.workoutPlan,
                dietPlan: aiOutputWithIds.dietPlan,
                userId: userId
            }
        })
        return new Response(JSON.stringify({ success: true, plan: newPlan }), { status: 201 });
    } catch (error) {
        console.error(error);
        return new Response(JSON.stringify({ error: "Failed to create plan" }), { status: 500 });
    }
}