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
                    - Arrays must be real JSON arrays
                    - Objects must be real JSON objects
                    - NEVER return strings where objects or arrays are required
                    - If data is missing, infer the MOST RECENT user intent
                    - If units are ambiguous, prefer metric
                    - If user contradicts themselves, prefer later statements
                    - NEVER omit required fields

                    Generate:
                    1. planName (string, REQUIRED)
                    2. fitnessProfile (all fields REQUIRED)
                    3. workoutPlan (5-day split, structured exercises)
                    4. dietPlan (5-day meals + calorie goal)

                    JSON schema (MUST FOLLOW EXACTLY):

                    {
                    "planName": string,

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
                        "monday": [
                        { "exercise": string, "sets": number, "reps": number }
                        ],
                        "tuesday": [
                        { "exercise": string, "sets": number, "reps": number }
                        ],
                        "wednesday": [
                        { "exercise": string, "sets": number, "reps": number }
                        ],
                        "thursday": [
                        { "exercise": string, "sets": number, "reps": number }
                        ],
                        "friday": [
                        { "exercise": string, "sets": number, "reps": number }
                        ]
                    },

                    "dietPlan": {
                        "calorieGoal": number,

                        "monday": [
                        { "name": "Breakfast | Lunch | Dinner", "foods": string[] }
                        ],
                        "tuesday": [
                        { "name": "Breakfast | Lunch | Dinner", "foods": string[] }
                        ],
                        "wednesday": [
                        { "name": "Breakfast | Lunch | Dinner", "foods": string[] }
                        ],
                        "thursday": [
                        { "name": "Breakfast | Lunch | Dinner", "foods": string[] }
                        ],
                        "friday": [
                        { "name": "Breakfast | Lunch | Dinner", "foods": string[] }
                        ]
                    }
                    }

                    Additional rules:
                    - dietPlan.calorieGoal must be a realistic daily target based on fitnessProfile
                    - Each day in dietPlan MUST contain EXACTLY 3 meals:
                    Breakfast, Lunch, Dinner
                    - Each workout day must contain 4–6 exercises
                    - planName must be short, descriptive, and goal-oriented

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