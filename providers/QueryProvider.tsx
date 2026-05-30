'use client'
import { QueryClient, QueryClientProvider, MutationCache, QueryCache, isServer } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState } from 'react'
import { useAuthStore } from '@/stores/auth.store'
import { logAdminEvent } from '@/lib/firebase/analytics'

let queryClient: QueryClient | undefined

function makeQueryClient() {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime:            60 * 1000,
        gcTime:               5 * 60 * 1000,
        retry:                1,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: 0 },
    },
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) => {
        logAdminEvent('admin_mutation_error', {
          mutation_key: String(mutation.options.mutationKey ?? 'unknown'),
          error_message: error instanceof Error ? error.message : 'unknown',
        })
        if ((error as { status?: number })?.status === 401) {
          useAuthStore.getState().logout()
          window.location.href = '/admin/login?reason=session_expired'
        }
      },
      onSettled: (_data, _error, _vars, _ctx, mutation) => {
        const invalidates = mutation.meta?.invalidates as string[][] | undefined
        if (invalidates && queryClient) {
          invalidates.forEach((key) => {
            queryClient!.invalidateQueries({ queryKey: key })
          })
        }
      },
    }),
    queryCache: new QueryCache({
      onError: (error) => {
        logAdminEvent('admin_query_error', {
          error_message: error instanceof Error ? error.message : 'unknown',
        })
      },
    }),
  })
  return client
}

let browserQueryClient: QueryClient | undefined

function getQueryClient() {
  if (isServer) return makeQueryClient()
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient()
    queryClient = browserQueryClient
  }
  return browserQueryClient
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(getQueryClient)
  return (
    <QueryClientProvider client={client}>
      {children}
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  )
}
