import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";

export async function POST(request: Request) {
  const { weight } = await request.json();
  const user = await currentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }
  if(weight <= 0) {
    return new Response("Weight must be greater than 0", { status: 400 });
  }
  await prisma.weightLog.create({
    data: { weightKg: weight, userId: user.id, loggedAt: new Date() },
  });
  return new Response(JSON.stringify({ success: true }), { status: 200 });
}