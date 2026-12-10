import { initTRPC, TRPCError } from '@trpc/server'

const t = initTRPC.create()

export const appRouter = t.router({})