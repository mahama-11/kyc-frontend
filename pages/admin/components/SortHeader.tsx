import React from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'

export const SortHeader: React.FC<{
  label: string
  field: string
  currentSort: string
  currentOrder: 'asc' | 'desc'
  onSort: (field: string) => void
}> = ({ label, field, currentSort, currentOrder, onSort }) => {
  return (
    <th
      className="px-6 py-3 font-semibold text-slate-500 cursor-pointer hover:text-primary-600 transition-colors select-none"
      onClick={() => onSort(field)}
    >
      <div className="flex items-center gap-1">
        {label}
        {currentSort === field ? (
          currentOrder === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
        ) : (
          <ArrowUpDown size={14} className="opacity-30" />
        )}
      </div>
    </th>
  )
}
