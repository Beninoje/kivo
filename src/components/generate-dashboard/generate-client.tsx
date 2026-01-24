"use client"
import { Bot } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../ui/button'
import Vapi from '@vapi-ai/web';
import vapi from '@vapi-ai/web';
import { toast } from 'sonner';
import { cleanConversation } from '@/utils';
type Props = {
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    imageUrl: string | null;
  } | null;
};

const GenerateClientPage = ({user}: Props) => {
    const [callStarted, setCallStarted] = useState(false)
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [conversation, setConversation] = useState<any[]>([]);
    const endCallTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const conversationRef = useRef<any[]>([]);
    const vapiRef = useRef<any>(null);
    useEffect(() => {
  // Initialize Vapi once
  if (!vapiRef.current) {
    vapiRef.current = new Vapi("d241dfb6-22ec-4bf8-b124-001436c5188d");
    
    vapiRef.current.on("call-end", async () => {
      console.log("📞 Call ended");
      setCallStarted(false);
      
      // Process the conversation
      await handleCallEnd();
    })
    
    vapiRef.current.on("message", (message: any) => {
      console.log("💬 New message:", message);
      
      // Log transcripts for debugging
      if (message?.type === "transcript") {
        console.log("📝 Transcript:", message);
      }
      
      // Store in BOTH state and ref
      setConversation(prev => [...prev, message]);
      conversationRef.current.push(message); // ← ADD THIS
      
      // Detect when AI says it's done
      if (message?.type === "transcript" && 
          message?.role === "assistant" &&
          message?.transcriptType === "final") {
        
        const transcript = message?.transcript?.toLowerCase() || "";
        
        console.log("🔍 Checking transcript:", transcript);
        
        // Check if AI indicates completion
        if (transcript.includes("created your plan") || 
            transcript.includes("i've got everything") ||
            transcript.includes("all set") ||
            transcript.includes("that's all i need") ||
            transcript.includes("i have everything") ||
            transcript.includes("create your personalized plan") ||
            transcript.includes("build your plan")) {
          
          console.log("🎯 AI indicated completion, ending call in 2 seconds...");
          
          // Clear any existing timeout
          if (endCallTimeoutRef.current) {
            clearTimeout(endCallTimeoutRef.current);
          }
          
          // End call after 2 seconds (let AI finish speaking)
          endCallTimeoutRef.current = setTimeout(() => {
            console.log("⏰ Ending call now...");
            vapiRef.current?.stop();
          }, 2000);
        }
      }
    })
  }

  return () => {
    if (endCallTimeoutRef.current) {
      clearTimeout(endCallTimeoutRef.current);
    }
  };
}, []);

const handleCallEnd = async () => {
  // Use the ref instead of state
  console.log("📋 Final conversation from ref:", conversationRef.current);
  
  if (conversationRef.current.length === 0) {
    console.warn("⚠️ No conversation to process");
    return;
  }

  setIsProcessing(true);
  setError(null);
  
  // Clear timeout if exists
  if (endCallTimeoutRef.current) {
    clearTimeout(endCallTimeoutRef.current);
    endCallTimeoutRef.current = null;
  }

  try {
    // Extract the conversation text from ref
    const conversationText = conversationRef.current
      .filter(msg => msg.type === "transcript" && msg.transcriptType === "final")
      .map(msg => `${msg.role === "assistant" ? "AI" : "User"}: ${msg.transcript}`)
      .join("\n");
      
    const cleanedConversation = cleanConversation(conversationText);
    console.log("📤 Sending conversation to backend:", cleanedConversation);

    // Send to your backend
    const response = await fetch('/api/generate-plan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversation: cleanedConversation,
        userId: user?.id
      })
    });

    if (!response.ok) {
      throw new Error('Failed to generate plan');
    }

    const result = await response.json();
    console.log("✅ Plan generated successfully:", result);
    
    setSuccess(true);
    
  } catch (err) {
    console.error("❌ Error processing conversation:", err);
    setError(err instanceof Error ? err.message : "Failed to generate plan");
  } finally {
    setIsProcessing(false);
    setIsLoading(false);
  }
}

const startCall = () => {
    if (callStarted) {
        vapiRef.current?.stop();
        setCallStarted(false);
        setIsLoading(false);
    } else {
      setIsLoading(true);
        // Reset state AND ref
        setConversation([]);
        conversationRef.current = []; // ← ADD THIS
        setError(null);
        setSuccess(false);
        
        // Start call
        
        vapiRef.current?.start(assistantOptions);
        setCallStarted(true);
        setIsLoading(false);

    }
}
    
    const assistantOptions = {
      name: "AI Fitness Coach",
      firstMessage: `Hey ${user?.firstName || "there"}! I'm your fitness coach. Want to build a workout plan, an eating plan, or both?`,
      transcriber: { 
        provider: "deepgram" as const, 
        model: "nova-2", 
        language: "en-US" 
      },
      voice: { 
        provider: "vapi" as const, 
        voiceId: "Elliot" 
      },
      
      // IMPORTANT: Adjust silence timeout settings
      silenceTimeoutSeconds: 30, // Increase from default 10 seconds
      maxDurationSeconds: 600, // 10 minutes max
      
      model: {
        provider: "openai" as const,
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `
            You are an AI Fitness Coach and Nutrition Coach.
            Ask the user questions to fill out a fitness profile:
            • age, height, weight
            • activity level, experience
            • primary goal, target weight
            • dietary restrictions

            Ask one question at a time, respond friendly and motivating.
            
            Once you have collected ALL the required information, call the "submitFitnessProfile" function with the complete data.
            After calling the function, say EXACTLY: "Perfect! I've created your plan. Talk to you soon!"
            DO NOT ask any follow-up questions after calling the function.
            `.trim(),
          },
        ],
        functions: [
          {
            name: "submitFitnessProfile",
            description: "Submit the complete fitness profile when all information has been collected from the user",
            parameters: {
              type: "object",
              properties: {
                fitnessProfile: {
                  type: "object",
                  properties: {
                    age: { type: "number", description: "User's age in years" },
                    heightCm: { type: "number", description: "User's height in centimeters" },
                    weightKg: { type: "number", description: "User's current weight in kilograms" },
                    activityLevel: { 
                      type: "string",
                      enum: ["SEDENTARY", "LIGHT", "MODERATE", "VERY_ACTIVE", "ATHLETE"],
                      description: "User's current activity level"
                    },
                    experience: {
                      type: "string",
                      enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
                      description: "User's fitness experience level"
                    },
                    primaryGoal: {
                      type: "string",
                      enum: ["FAT_LOSS", "MUSCLE_GAIN", "STRENGTH", "ENDURANCE", "RECOMPOSITION", "GENERAL_FITNESS"],
                      description: "User's primary fitness goal"
                    },
                    targetWeightKg: { 
                      type: "number", 
                      description: "User's target weight in kilograms (can be null)"
                    },
                    dietaryRestrictions: {
                      type: "string",
                      enum: ["NONE", "KOSHER", "GLUTEN_FREE", "LACTOSE_FREE", "DAIRY_FREE", "NUT_FREE", "EGG_FREE", "SOY_FREE", "SHELLFISH_FREE"],
                      description: "User's dietary restrictions"
                    }
                  },
                  required: ["age", "heightCm", "weightKg", "activityLevel", "experience", "primaryGoal", "dietaryRestrictions"]
                }
              },
              required: ["fitnessProfile"]
            }
          }
        ]
      },
    };


  return (
    <div className="flex h-full justify-center items-center mx-auto max-w-7xl px-6 space-y-10">
      <div className="flex flex-col gap-3">
        <header className='w-full text-center'>
          <h1 className='text-3xl font-semibold'>Generate Your <span className='text-blue-500 uppercase'>Fitness Program</span></h1>
          <p className='text-muted-foreground text-sm'>Have a conversation with our AI to create a personalized workout plan.</p>
        </header>
        <div className="flex flex-col lg:flex-row items-center justify-center gap-4 pt-4 ">
          <div className="flex flex-col items-center justify-evenly bg-zinc-700 p-6 rounded-lg border border-zinc-600 lg:w-80 w-full h-full lg:h-72">
            <div className="flex flex-col items-center mb-4">
              <div className="bg-blue-500 flex items-center justify-center rounded-full w-20 h-20">
                <Bot className='w-10 h-10 text-white'/>
              </div>
                <h2 className="text-lg font-medium ">Kivo AI</h2>
                <p className="text-xs text-muted-foreground">Fitness & Diet Coach</p>
            </div>
            <div className='flex justify-center items-center rounded-lg text-xs text-muted-foreground bg-slate-700 border border-slate-600 px-3 py-0.5 '>
              <div className="rounded-full w-1.5 h-1.5 bg-slate-500 mr-2"></div>
              Waiting...
            </div>
              
          </div>
          <div className="flex flex-col items-center justify-evenly bg-zinc-700 p-6 rounded-lg border border-zinc-600 lg:w-80 w-full h-full lg:h-72">
            <div className="flex flex-col items-center mb-4">
              <div className="bg-blue-500 text-2xl flex items-center justify-center rounded-full w-20 h-20">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
                <h2 className="text-lg font-medium ">You</h2>
                <p className="text-xs text-muted-foreground">{user?.firstName}</p>
            </div>
            <div className='flex justify-center items-center rounded-lg text-xs bg-slate-700 border border-slate-600 px-3 py-0.5 '>
              <div className="rounded-full w-1.5 h-1.5 bg-green-500 mr-2"></div>
              Ready
            </div>
              
          </div>
        </div>
        {/* {callStarted && (
           <div className="bg-zinc-700 p-3 rounded-lg border border-zinc-600 h-60">
            <p className='text-[11px] text-left text-muted-foreground'>Kivo AI:</p>
            <p className='text-sm'>Hello {user?.firstName}, today I will help you build a personalized fitness program.</p>
          </div>
        )} */}
       
        <div className="pt-4 flex justify-center">
          <Button 
            variant={`${callStarted ? "destructive" : "outline"}`} 
            className={`rounded-md`} 
            onClick={startCall}
            disabled={isLoading}
          >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                </>
              ) : callStarted ? (
                "End Call"
              ) : (
                "Start Call"
              )}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default GenerateClientPage