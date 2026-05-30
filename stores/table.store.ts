'use client'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

type Density = 'compact' | 'comfortable' | 'spacious'

export const EMPTY_COLUMN_VISIBILITY: Record<string, boolean> = {}

interface TableState {
  columnVisibility: Record<string, Record<string, boolean>>
  columnOrder:      Record<string, string[]>
  density:          Record<string, Density>
}

interface TableActions {
  setColumnVisibility: (tableId: string, colId: string, visible: boolean) => void
  setColumnOrder:      (tableId: string, order: string[]) => void
  setDensity:          (tableId: string, density: Density) => void
  resetTable:          (tableId: string) => void
}

export const useTableStore = create<TableState & TableActions>()(
  persist(
    immer((set) => ({
      columnVisibility: {},
      columnOrder:      {},
      density:          {},

      setColumnVisibility: (tableId, colId, visible) => set((s) => {
        if (!s.columnVisibility[tableId]) s.columnVisibility[tableId] = {}
        s.columnVisibility[tableId][colId] = visible
      }),

      setColumnOrder: (tableId, order) => set((s) => {
        s.columnOrder[tableId] = order
      }),

      setDensity: (tableId, density) => set((s) => {
        s.density[tableId] = density
      }),

      resetTable: (tableId) => set((s) => {
        delete s.columnVisibility[tableId]
        delete s.columnOrder[tableId]
        delete s.density[tableId]
      }),
    })),
    {
      name: 'worth-admin-tables',
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export const useTableDensity = (tableId: string): Density =>
  useTableStore((s) => s.density[tableId] ?? 'comfortable')

export const useTableColumnVisibility = (tableId: string) =>
  useTableStore((s) => s.columnVisibility[tableId] ?? EMPTY_COLUMN_VISIBILITY)
