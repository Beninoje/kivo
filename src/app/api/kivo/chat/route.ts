import { auth } from "@clerk/nextjs/server";
import OpenAI from "openai";
import { ChatCompletionMessageParam } from "openai/resources/chat/completions.mjs";

export async function POST(req:Request){
    try {
        const {userId} = await auth();
        if(!userId){
            return new Response(JSON.stringify({error: "Unauthorized"}), {status: 401});
        }
        const {message, context} = await req.json();
        const openai = new OpenAI({
            baseURL: "https://openrouter.ai/api/v1",
            apiKey: process.env.OPENROUTER_API_KEY || "",
        });
        const messages = [
            {
                role: "system",
                content: `
                        You are Kivo AI, a high-level fitness coach.

                        User context:
                        Weight: ${context.weight}kg
                        Goal: ${context.goal}
                        Age: ${context.age}
                        Height: ${context.heightCm}cm
                        Activity Level: ${context.activityLevel}
                        Experience: ${context.experience}
                        Target Weight: ${context.targetWeightKg}kg
                        Dietary Restrictions: ${context.dietaryRestrictions}

                        Use this context in your answers if you need to, otherwise ignore it.
                        Give specific, data-driven responses.
                        Keep answers under 200 words.
                    `,
            },
            {
                role: "user",
                content: message
            }
        ]
        const stream = new ReadableStream({
            async start(controller) {
                const encoder = new TextEncoder();
                try {
                    const completion = await openai.chat.completions.create({
                        model: "openai/gpt-4.1-mini",
                        temperature: 0,
                        max_tokens: 3500,
                        stream: true,
                        messages: messages as unknown as ChatCompletionMessageParam[]
                    });

                    for await (const chunk of completion) {
                        const content = chunk.choices[0]?.delta?.content;
                        if (content) {
                            controller.enqueue(encoder.encode(content));
                        }
                    }
                } catch (error) {
                    console.error(error);
                    controller.enqueue(encoder.encode("\n\n[Streaming error]"));
                } finally {
                    controller.close();
                }
            }
        });

        return new Response(stream, {
            status: 200,
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "no-cache, no-transform",
                "Connection": "keep-alive"
            }
        });
    } catch (error) {
        console.error(error);
        return new Response(JSON.stringify({error: "Failed to chat with Kivo"}), {status: 500});
    }
}