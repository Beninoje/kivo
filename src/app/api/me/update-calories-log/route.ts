import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";

export async function PUT(request: Request) {
  const { id, calories } = await request.json();
  const user = await currentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }
  const logId = typeof id === "string" ? Number(id) : id;
  if (!logId || typeof calories !== "number" || calories <= 0) {
    return new Response("Invalid request", { status: 400 });
  }

  const updatedLog = await prisma.calorieLog.update({
    where: { id: logId, userId: user.id },
    data: { calories: calories },
  });

  return new Response(JSON.stringify(updatedLog), { status: 200 });
}
