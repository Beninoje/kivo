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
        const {
            age,
            heightCm,
            weightKg,
            targetWeightKg,
            activityLevel,
            experience,
            primaryGoal,
            dietaryRestrictions 
        } = await req.json();
        const openai = new OpenAI({
            baseURL: "https://openrouter.ai/api/v1",
            apiKey: process.env.OPENROUTER_API_KEY || "",
        });
        const prompt = `
                You are a STRICT data extraction and planning engine.

                Rules:
                - You MUST return valid JSON only
                - No markdown, no explanation
                - NEVER omit required fields

                User data:
                {
                    "age": ${age},
                    "heightCm": ${heightCm},
                    "weightKg": ${weightKg},
                    "targetWeightKg": ${targetWeightKg ?? "null"},
                    "activityLevel": "${activityLevel}",
                    "experience": "${experience}",
                    "primaryGoal": "${primaryGoal}",
                    "dietaryRestrictions": "${dietaryRestrictions}"
                }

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

                    "workoutPlan": [
                        {
                        "day": "Monday | Tuesday | Wednesday | Thursday | Friday",
                        "exercises": [
                            {
                            "exercise": string,
                            "sets": number,
                            "reps": number
                            }
                        ]
                        }
                    ],

                    "dietPlan": {
                    "calorieGoal": number,
                        "days": [
                            {
                            "day": "Monday | Tuesday | Wednesday | Thursday | Friday",
                            "meals": [
                                {
                                "name": "Breakfast | Lunch | Dinner",
                                "foods": [
                                    {
                                    "name": string,
                                    "quantity": number,
                                    "unit": "grams | ml | pieces | cups | tbsp | tsp | scoops"
                                    }
                                ]
                                }
                            ]
                            }
                        ]
                    }

                }

                

                - workoutPlan MUST contain exactly 5 objects in this order:
                Monday, Tuesday, Wednesday, Thursday, Friday

                - dietPlan.days MUST contain exactly 5 objects in this order:
                Monday, Tuesday, Wednesday, Thursday, Friday

                - Meals must appear in this order:
                Breakfast, Lunch, Dinner


                Return ONLY the JSON object.
`

        const completion = await openai.chat.completions.create({
                model: "openai/gpt-4o-mini",
                messages: [{ role: "user", content: prompt }],
                temperature: 0.7,
            })

            const content = completion.choices[0]?.message?.content

            if (!content) {
            throw new Error("No plan generated")
            }

            const aiOutput = JSON.parse(content)
            
        
        const newPlan = await prisma.plan.create({
            data:{
                name: aiOutput.planName,
                workoutPlan: aiOutput.workoutPlan,
                dietPlan: aiOutput.dietPlan,
                userId: userId
            }
        })
        return new Response(JSON.stringify({ success: true, plan: newPlan }), { status: 201 });
    } catch (error) {
        return new Response(JSON.stringify({ error: "Failed to create plan" }), { status: 500 });
    }
}