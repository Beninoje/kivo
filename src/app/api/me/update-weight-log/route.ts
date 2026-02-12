import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";

export async function PUT(request: Request) {
  const { id, weight } = await request.json();
  const user = await currentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }
  const logId = typeof id === "string" ? Number(id) : id;
  if (!logId || typeof weight !== "number" || weight <= 0) {
    return new Response("Invalid request", { status: 400 });
  }

  const updatedLog = await prisma.weightLog.update({
    where: { id: logId, userId: user.id },
    data: { weightKg: weight },
  });

  return new Response(JSON.stringify(updatedLog), { status: 200 });
}
