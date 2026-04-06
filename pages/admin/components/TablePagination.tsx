import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export const TablePagination: React.FC<{
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  isLoading: boolean
  pageLabel: string
  ofLabel: string
}> = ({ currentPage, totalPages, onPageChange, isLoading, pageLabel, ofLabel }) => {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30">
      <span className="text-xs text-slate-500">
        {pageLabel} {currentPage} {ofLabel} {totalPages}
      </span>
      <div className="flex gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1 || isLoading}
          className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages || isLoading}
          className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
