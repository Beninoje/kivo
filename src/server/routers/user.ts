// src/server/routers/user.ts
import { z } from 'zod';
import { router, procedure } from '../trpc';
import { prisma } from '@/lib/prisma';

export const userRouter = router({
  createUser: procedure
    .input(
      z.object({
        clerkId: z.string(),
        firstName: z.string(),
        lastName: z.string(),
        email: z.string().email(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.user.create({
        data: {
          clerkId: input.clerkId,
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
        },
      });
    }),
    fetchPlan: procedure
    .input(
      z.object({
        planId: z.number(),
      })
    )
    .query(async ({ ctx, input }) => {
      return ctx.prisma.plan.findUnique({
        where: {
          id: input.planId,
        },
      });
    }),
});
