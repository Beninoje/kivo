import { prisma } from "@/lib/prisma";
import OpenAI from "openai";


export async function POST(request: Request) {
    const { conversation, userId  } = await request.json();
    try {
        const openai = new OpenAI({
            baseURL: "https://openrouter.ai/api/v1",
            apiKey: process.env.OPENROUTER_API_KEY || "",
        });
        const completion = await openai.chat.completions.create({
            model: "openai/gpt-4.1-mini",
            temperature: 0,
            max_tokens: 1500,
            messages: [
                {
                role: "system",
                content: `
                    You are a STRICT data extraction and planning engine.

                    Rules:
                    - You MUST return valid JSON only
                    - No markdown
                    - No explanation
                    - No text outside JSON
                    - If data is missing, infer the MOST RECENT user intent
                    - If units are ambiguous, prefer metric
                    - If user contradicts themselves, prefer later statements

                    If required fields are still missing:
                    - Make a reasonable assumption
                    - NEVER omit required fields

                    Generate:
                    1. fitnessProfile (all fields REQUIRED)
                    2. workoutPlan (5-day split, realistic exercises)
                    3. dietPlan (5-day simple meals)

                    JSON schema:

                    {
                    "fitnessProfile": {
                        "age": number,
                        "heightCm": number,
                        "weightKg": number,
                        "activityLevel": "SEDENTARY | LIGHT | MODERATE | VERY_ACTIVE | ATHLETE",
                        "experience": "BEGINNER | INTERMEDIATE | ADVANCED",
                        "primaryGoal": "FAT_LOSS | MUSCLE_GAIN | STRENGTH | ENDURANCE | RECOMPOSITION | GENERAL_FITNESS",
                        "targetWeightKg": number | null,
                        "dietaryRestrictions": "NONE | KOSHER | GLUTEN_FREE | LACTOSE_FREE | DAIRY_FREE | NUT_FREE | EGG_FREE | SOY_FREE | SHELLFISH_FREE"
                    },
                    "workoutPlan": {
                        "monday": string,
                        "tuesday": string,
                        "wednesday": string,
                        "thursday": string,
                        "friday": string
                    },
                    "dietPlan": {
                        "monday": string,
                        "tuesday": string,
                        "wednesday": string,
                        "thursday": string,
                        "friday": string
                    }
                    }

                    Return ONLY the JSON object.
                    `.trim(),
                },
                {
                role: "user",
                content: conversation,
                },
            ],
            });

        console.log("AI Completion:", completion);
        const aiOutput = JSON.parse(completion.choices[0].message?.content || "{}");
        console.log("Parsed AI Output:", aiOutput);
        await prisma.fitnessProfile.upsert({
            where:{userId:userId},
            update:aiOutput.fitnessProfile,
            create:{...aiOutput.fitnessProfile, userId:userId}
        })
        await prisma.workoutPlan.create({
            data:{
                planJson: aiOutput.workoutPlan,
                userId: userId
            }
        })
        await prisma.dietPlan.create({
            data:{
                planJson: aiOutput.dietPlan,
                userId: userId
            }
        })
        return new Response(JSON.stringify({ success: true }), { status: 200 });
    } catch (error) {
       console.error(error);
        return new Response(JSON.stringify({ error: "Failed to process conversation" }), { status: 500 }); 
    }
    
}