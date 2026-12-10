import { createTRPCClient, httpBatchLink, routerType } from '@trpc/client'
import { TRPC_URL } from '../lib/api'

import type { AppRouter } from '../../../server/src/trpc/trpc'

export const trpc = createTRPCClient({
    router: routerType<AppRouter>(),
    links: [
        httpBatchLink({
            url: TRPC_URL,
        }),
    ],
})
