'use client'
import { useCallback, useMemo } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import type { SortingState } from '@tanstack/react-table'

export type TableParamDefaults = {
  page?:     number
  pageSize?: number
  search?:   string
  sort?:     string
  [key: string]: string | number | boolean | undefined
}

export function useTableParams<T extends TableParamDefaults>(defaults: T) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()

  const params = useMemo((): T => {
    const result = { ...defaults } as T
    searchParams.forEach((value, key) => {
      if (!(key in defaults)) return
      const def = defaults[key]
      if (typeof def === 'number') {
        const n = Number(value)
        if (!isNaN(n)) (result as Record<string, unknown>)[key] = n
      } else if (typeof def === 'boolean') {
        (result as Record<string, unknown>)[key] = value === 'true'
      } else {
        (result as Record<string, unknown>)[key] = value
      }
    })
    return result
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const setParams = useCallback(
    (updates: Partial<T>) => {
      const next = new URLSearchParams(searchParams.toString())

      const nonPageChange = Object.keys(updates).some((k) => k !== 'page' && k !== 'pageSize')
      if (nonPageChange) next.delete('page')

      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === '' || value === defaults[key]) {
          next.delete(key)
        } else {
          next.set(key, String(value))
        }
      }

      const qs = next.toString()
      if (qs === searchParams.toString()) return
      router.replace(`${pathname}${qs ? `?${qs}` : ''}`, { scroll: false })
    },
    [router, pathname, searchParams, defaults],
  )

  function parseSortParam(sort: string | undefined): SortingState {
    if (!sort) return []
    return sort.split(',').flatMap((s) => {
      const [id, dir] = s.split(':')
      return id ? [{ id, desc: dir === 'desc' }] : []
    })
  }

  function serializeSortState(sorting: SortingState): string {
    return sorting.map((s) => `${s.id}:${s.desc ? 'desc' : 'asc'}`).join(',')
  }

  return { params, setParams, parseSortParam, serializeSortState }
}
