import { ChatMessage } from "./types";

export const mockChatMessages: ChatMessage[] = [
    {
      id: "1",
      role: "user",
      content: "How many calories should I eat to lose fat?",
      createdAt: "2026-02-13T10:00:00Z"
    },
    {
      id: "2",
      role: "assistant",
      content:
        "Based on your current weight (78kg), height (178cm), and activity level, your estimated maintenance calories are around 2,550 kcal/day.\n\nFor sustainable fat loss, I recommend a 400–500 kcal deficit. That puts you at approximately 2,050–2,150 kcal per day.\n\nWould you like me to adjust your meal plan to match this target?",
      createdAt: "2026-02-13T10:00:05Z"
    },
    {
      id: "3",
      role: "user",
      content: "How much protein should I eat?",
      createdAt: "2026-02-13T10:02:00Z"
    },
    {
      id: "4",
      role: "assistant",
      content:
        "For fat loss while preserving muscle, you should aim for 1.8–2.2g of protein per kg of bodyweight.\n\nAt 78kg, that’s approximately 140–170g of protein daily.\n\nRight now you're averaging 112g per day. Increasing protein slightly would improve recovery and muscle retention.",
      createdAt: "2026-02-13T10:02:06Z"
    },
    {
      id: "5",
      role: "user",
      content: "I gained 0.6kg overnight. Did I gain fat?",
      createdAt: "2026-02-14T08:00:00Z"
    },
    {
      id: "6",
      role: "assistant",
      content:
        "No — gaining 0.6kg overnight is almost certainly water weight.\n\nCommon causes:\n• Higher sodium intake\n• Increased carbs\n• Muscle inflammation from training\n• Poor sleep\n\nYour 7-day average is still trending downward, so fat loss is progressing normally.",
      createdAt: "2026-02-14T08:00:04Z"
    },
    {
      id: "7",
      role: "user",
      content: "Should I do cardio after lifting?",
      createdAt: "2026-02-14T18:00:00Z"
    },
    {
      id: "8",
      role: "assistant",
      content:
        "Yes — if your goal is fat loss, light-to-moderate cardio after lifting is effective.\n\nHowever, since your goal is muscle gain, I recommend limiting cardio to 2–3 short sessions per week to avoid interfering with recovery.\n\nWould you like me to add structured cardio to your plan?",
      createdAt: "2026-02-14T18:00:07Z"
    }
  ];
  