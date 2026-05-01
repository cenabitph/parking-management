import clsx from 'clsx'

interface PaginationProps {
  page: number
  pages: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, pages, total, pageSize, onPageChange }: PaginationProps) {
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
        Showing <span className="font-bold text-gray-800 dark:text-gray-200">{start}–{end}</span> of{' '}
        <span className="font-bold text-gray-800 dark:text-gray-200">{total}</span> results
      </p>
      <div className="flex gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={clsx(
            'px-3 py-1.5 text-xs font-bold border border-gray-300 dark:border-gray-600 transition-colors',
            page <= 1
              ? 'opacity-40 cursor-not-allowed bg-white dark:bg-gray-900'
              : 'bg-white hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-800 cursor-pointer'
          )}
        >
          ← Prev
        </button>

        {Array.from({ length: Math.min(pages, 7) }).map((_, i) => {
          const pageNum = i + 1
          return (
            <button
              key={pageNum}
              onClick={() => onPageChange(pageNum)}
              className={clsx(
                'px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer',
                pageNum === page
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-gray-300 hover:bg-gray-100 dark:bg-gray-900 dark:border-gray-600 dark:hover:bg-gray-800'
              )}
            >
              {pageNum}
            </button>
          )
        })}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
          className={clsx(
            'px-3 py-1.5 text-xs font-bold border border-gray-300 dark:border-gray-600 transition-colors',
            page >= pages
              ? 'opacity-40 cursor-not-allowed bg-white dark:bg-gray-900'
              : 'bg-white hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-800 cursor-pointer'
          )}
        >
          Next →
        </button>
      </div>
    </div>
  )
}
