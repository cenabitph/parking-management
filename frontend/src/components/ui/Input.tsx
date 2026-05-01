import { forwardRef, type InputHTMLAttributes } from 'react'
import clsx from 'clsx'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label className="text-xs font-bold uppercase tracking-wide text-gray-700 dark:text-gray-300">
            {label}
          </label>
        )}
        <input
          ref={ref}
          {...props}
          className={clsx(
            'px-3 py-2 border-2 text-sm font-medium bg-white dark:bg-gray-800 dark:text-white outline-none transition-colors',
            error
              ? 'border-red-500 focus:border-red-600'
              : 'border-gray-300 focus:border-blue-600 dark:border-gray-600 dark:focus:border-blue-500',
            className
          )}
        />
        {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'
