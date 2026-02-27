"use client";

import { Bot } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../ui/button";
import { cleanConversation } from "@/utils";
import { useRouter } from "next/navigation";
import Vapi from "@vapi-ai/web";
import { TalkingDots } from "./talking-indicator";
import { ProgressWithLabel } from "../ui/progress-with-label";
import { Dialog, DialogContent } from "../ui/dialog";

type Props = {
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
};

const GenerateClientPage = ({ user }: Props) => {
  const router = useRouter();

  const [callStarted, setCallStarted] = useState(false);
  const [conversation, setConversation] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const [assistantTalking, setAssistantTalking] = useState(false);
  const [userTalking, setUserTalking] = useState(false);

  const vapiRef = useRef<any>(null);
  const conversationRef = useRef<any[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const profileCompletedRef = useRef(false);
  const endCallTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const completionPhraseDetectedRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  /* ---------------- ASSISTANT CONFIG ---------------- */

  const assistantOptions = {
    name: "AI Fitness Coach",

    firstMessage: `Hey ${
      user?.firstName || "there"
    }! I'm your fitness coach. Let's build both a workout plan and a diet plan for you today.`,

    transcriber: {
      provider: "deepgram",
      model: "nova-2",
      language: "en-US",
    },

    voice: {
      provider: "vapi",
      voiceId: "Elliot",
    },

    silenceTimeoutSeconds: 30,
    maxDurationSeconds: 600,

    model: {
      provider: "openai",
      model: "gpt-4o",

      messages: [
        {
          role: "system",
          content: `
You are an AI Fitness Coach and Nutrition Coach.

Ask the user questions to fill out a fitness profile for BOTH a workout plan and a diet plan:
• age, height, weight
• sex
• activity level, experience
• primary goal, target weight
• dietary restrictions

Ask ONE question at a time. You are always generating BOTH plans.

Once all info is collected call "submitFitnessProfile".

After calling function say EXACTLY:
"Perfect! I've created your plans. Talk to you soon!"
          `,
        },
      ],

      functions: [
        {
          name: "submitFitnessProfile",
          parameters: {
            type: "object",
            properties: {
              fitnessProfile: {
                type: "object",
                properties: {
                  age: { type: "number" },
                  heightCm: { type: "number" },
                  weightKg: { type: "number" },
                  sex: {
                    type: "string",
                    enum: ["MALE", "FEMALE"],
                  },
                  activityLevel: {
                    type: "string",
                    enum: [
                      "SEDENTARY",
                      "LIGHT",
                      "MODERATE",
                      "VERY_ACTIVE",
                      "ATHLETE",
                    ],
                  },

                  experience: {
                    type: "string",
                    enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
                  },

                  primaryGoal: {
                    type: "string",
                    enum: [
                      "FAT_LOSS",
                      "MUSCLE_GAIN",
                      "STRENGTH",
                      "ENDURANCE",
                      "RECOMPOSITION",
                      "GENERAL_FITNESS",
                    ],
                  },

                  targetWeightKg: {
                    type: "number",
                    nullable: true,
                  },

                  dietaryRestrictions: {
                    type: "string",
                    enum: [
                      "NONE",
                      "KOSHER",
                      "GLUTEN_FREE",
                      "LACTOSE_FREE",
                      "DAIRY_FREE",
                      "NUT_FREE",
                      "EGG_FREE",
                      "SOY_FREE",
                      "SHELLFISH_FREE",
                    ],
                  },
                },
                required: [
                  "age",
                  "heightCm",
                  "weightKg",
                  "sex",
                  "activityLevel",
                  "experience",
                  "primaryGoal",
                  "dietaryRestrictions",
                ],
              },
            },
            required: ["fitnessProfile"],
          },
        },
      ],
    },
  };

  /* ---------------- CONVERSATION HANDLER ---------------- */

  function updateConversation(newMsg: any) {
    setConversation((prev) => {
      if (!newMsg.transcript?.trim()) return prev;

      const last = prev[prev.length - 1];

      // streaming update
      if (last && last.role === newMsg.role && !last.isFinal) {
        const updated = [...prev.slice(0, -1), newMsg];
        conversationRef.current = updated;
        return updated;
      }

      // skip duplicate finals
      if (
        last &&
        last.role === newMsg.role &&
        last.isFinal &&
        last.transcript === newMsg.transcript
      ) {
        return prev;
      }

      const updated = [...prev, newMsg];
      conversationRef.current = updated;
      return updated;
    });
  }

  /* ---------------- INIT VAPI ---------------- */

  useEffect(() => {
    if (!vapiRef.current) {
      vapiRef.current = new Vapi(
        process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY!
      );

      vapiRef.current.on("call-start", () => {
        setCallStarted(true);

        profileCompletedRef.current = false;
        completionPhraseDetectedRef.current = false;

        if (endCallTimeoutRef.current) {
          clearTimeout(endCallTimeoutRef.current);
          endCallTimeoutRef.current = null;
        }
      });



      vapiRef.current.on("call-end", async () => {
        setCallStarted(false);
        setLoading(true);

        if (endCallTimeoutRef.current) {
          clearTimeout(endCallTimeoutRef.current);
          endCallTimeoutRef.current = null;
        }

        
        setTimeout(async () => {
          await saveConversation();
        }, 500);
      });



      vapiRef.current.on("message", (message: any) => {
          if (!message?.transcript) return;

         if (message.type === "function-call") {
            if (message.functionCall?.name === "submitFitnessProfile") {
              profileCompletedRef.current = true;
              console.log("✅ Fitness profile completed via function call");
            }
          }


          const isAssistant = message.role === "assistant";
          const isFinal = message.transcriptType === "final";

          // talking animation logic
          if (isAssistant) {
            setAssistantTalking(!isFinal);
          } else {
            setUserTalking(!isFinal);
          }

          const msg = {
            role: isAssistant ? "assistant" : "user",
            transcript: message.transcript,
            isFinal,
          };

          updateConversation(msg);

          if (
            message?.type === "transcript" &&
            message?.role === "assistant" &&
            message?.transcriptType === "final"
          ) {
            const transcript = message.transcript?.toLowerCase() || "";

            const completionDetected =
              transcript.includes("created your plan") ||
              transcript.includes("talk to you soon");

            if (completionDetected) {
              completionPhraseDetectedRef.current = true;
              console.log("✅ Completion phrase detected");
            }

            if (
              completionDetected &&
              (profileCompletedRef.current || completionPhraseDetectedRef.current)
            ) {
              console.log("🎯 Completion confirmed, scheduling call stop");

              if (!endCallTimeoutRef.current) {
                endCallTimeoutRef.current = setTimeout(() => {
                  console.log("⏰ Force stopping call...");
                  vapiRef.current?.stop();
                }, 2000);
              }
            }
          }


    });
    }
  }, []);

  /* ---------------- SAVE CONVERSATION ---------------- */

  const saveConversation = async () => {

     console.log("SAVE CHECK", {
      profileCompleted: profileCompletedRef.current,
      completionPhrase: completionPhraseDetectedRef.current,
      messages: conversationRef.current.length
    });

    if (
      !profileCompletedRef.current &&
      !completionPhraseDetectedRef.current
    ) {
      setLoading(false);
      return;
    }

    if (!conversationRef.current.length) {
      setLoading(false);
      return;
    }

    setIsProcessing(true);

    try {
      const text = conversationRef.current
        .filter((m) => m.isFinal)
        .map(
          (m) => `${m.role === "assistant" ? "AI" : "User"}: ${m.transcript}`
        )
        .join("\n");

      const cleaned = cleanConversation(text);

      console.log("GENERATE REQUEST", {
        userId: user?.id,
        conversationLength: cleaned.length,
      });

      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversation: cleaned,
          userId: user?.id,
        }),
      });
      const responseText = await response.clone().text();
      console.log("GENERATE RESPONSE", {
        ok: response.ok,
        status: response.status,
        body: responseText,
      });

      const data = responseText ? JSON.parse(responseText) : null;
      if (response.ok && data?.planId) {
        console.log("PLAN ID", data.planId);
        router.push(`/dashboard/plans/${data.planId}`);
      } else {
        console.log("ERROR", data?.error || "Unknown error");
        router.push("/dashboard");
      }
    } finally {
      setIsProcessing(false);
      setLoading(false);
    }
  };

  /* ---------------- START CALL ---------------- */

  const startCall = async () => {
  if (callStarted) {
    vapiRef.current?.stop();
    setCallStarted(false);
    return;
  }

  setConversation([]);
  conversationRef.current = [];
  profileCompletedRef.current = false;
  completionPhraseDetectedRef.current = false;

  setCallStarted(true);

  await vapiRef.current.start(assistantOptions);
};

  /* ---------------- AUTO SCROLL ---------------- */

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);
  
  useEffect(() => {
    if (loading) {
        const totalTime = 30_000; // 30 seconds
        const intervalTime = 700; // update every 0.5s
        const increments = totalTime / intervalTime; // number of steps
        const incrementValue = 95 / increments; // reach 95% by the end

        const interval = setInterval(() => {
        setProgress((p) => Math.min(p + incrementValue, 95));
        }, intervalTime);

        return () => clearInterval(interval);
    } else {
        setProgress(0);
    }
    }, [loading]);

  return (
    <div className="flex h-screen justify-center items-center mx-auto max-w-7xl px-6 space-y-10">
      <div className="flex flex-col gap-3">
        <header className='w-full text-center'>
          <h1 className='text-3xl font-semibold'>Generate Your <span className='text-blue-500 uppercase'>Fitness Program</span></h1>
          <p className='text-muted-foreground text-sm'>Have a conversation with our AI to create a personalized workout plan.</p>
        </header>
        <div className="flex flex-col lg:flex-row items-center justify-center gap-4 pt-4 ">
          <div className="flex flex-col items-center justify-evenly bg-zinc-700 p-6 rounded-lg border border-zinc-600 lg:w-80 w-full h-full lg:h-72">
            <div className="flex flex-col items-center mb-4">
              <div className="bg-blue-500 flex items-center justify-center rounded-full sm:w-20 sm:h-20 w-14 h-14">
                <Bot className='sm:w-10 sm:h-10 w-8 h-8 text-white'/>
              </div>
                <h2 className="text-lg font-medium ">Kivo AI</h2>
                <p className="text-xs text-muted-foreground">Fitness & Diet Coach</p>
            </div>
            <div className='flex justify-center items-center rounded-lg text-xs bg-slate-700 border border-slate-600 px-3 py-0.5'>
              <div className={`rounded-full w-1.5 h-1.5 mr-2 ${assistantTalking ? "bg-blue-400 animate-pulse" : "bg-slate-500"}`} />
              {assistantTalking ? "Speaking..." : "Waiting..."}
            </div>

              
          </div>
          <div className="flex flex-col items-center justify-evenly bg-zinc-700 p-6 rounded-lg border border-zinc-600 lg:w-80 w-full h-full lg:h-72">
            <div className="flex flex-col items-center mb-4">
              <div className="bg-blue-500 text-xl sm:text-2xl flex items-center justify-center rounded-full sm:w-20 sm:h-20 w-14 h-14">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
                <h2 className="text-lg font-medium ">You</h2>
                <p className="text-xs text-muted-foreground">{user?.firstName}</p>
            </div>
            <div className='flex justify-center items-center rounded-lg text-xs bg-slate-700 border border-slate-600 px-3 py-0.5'>
              <div className={`rounded-full w-1.5 h-1.5 mr-2 ${userTalking ? "bg-green-400 animate-pulse" : "bg-green-500"}`} />
              {userTalking ? "Talking..." : "Ready"}
            </div>

              
          </div>
        </div>
        {callStarted && (
            <div className="bg-zinc-800 p-4 rounded-xl border border-zinc-700 h-72 overflow-y-auto w-full max-w-2xl mx-auto space-y-3">

              {conversation.map((msg, i) => {
                const isAssistant = msg.role === "assistant";

                return (
                  <div
                    key={i}
                    className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`
                        max-w-[75%] px-4 py-2 rounded-xl text-sm
                        ${isAssistant
                          ? "bg-blue-500/20 border border-blue-500/30 text-blue-200"
                          : "bg-green-500/20 border border-green-500/30 text-green-200"}
                      `}
                    >
                      <p className="text-[10px] opacity-70 mb-1">
                        {isAssistant ? "Kivo AI" : "You"}
                      </p>

                      <p>{msg.transcript}</p>

                      {!msg.isFinal && <TalkingDots />}
                    </div>
                  </div>
                );
              })}

              <div ref={chatEndRef} />
            </div>
          )}

       
        <div className="pt-4 flex justify-center">
          <Button 
            variant={`${callStarted ? "destructive" : "outline"}`} 
            className={`rounded-md`} 
            onClick={startCall}
            
          >
              { callStarted ? (
                "End Call"
              ) : (
                "Start Call"
              )}
          </Button>
        </div>
      </div>
      <Dialog open={loading} >
            <DialogContent className="w-125  flex flex-col gap-4 text-center p-10 justify-around">
                <ProgressWithLabel progress={progress} />
                <p className='text-xs text-muted-foreground'>Please wait while your plan is being generated...</p>
            </DialogContent>
        </Dialog>
    </div>
  );
};

export default GenerateClientPage;
