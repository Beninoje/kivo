import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";

export async function POST(request: Request) {
  const { calories } = await request.json();
  const user = await currentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }
  const caloriesNumber = typeof calories === "string" ? Number(calories) : calories;
  if (Number.isNaN(caloriesNumber) || caloriesNumber <= 0) {
    return new Response("Calories must be greater than 0", { status: 400 });
  }
  await prisma.calorieLog.create({
    data: { calories: caloriesNumber, userId: user.id, loggedAt: new Date() },
  });
  return new Response(JSON.stringify({ success: true }), { status: 200 });
}