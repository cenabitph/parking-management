import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'
import { Navigate } from 'react-router-dom'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

type FormData = z.infer<typeof schema>

export default function Login() {
  const { isAuthenticated, login, isLoggingIn } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-blue-600 flex items-center justify-center">
            <span className="text-white font-black text-lg">P</span>
          </div>
          <div>
            <p className="text-white font-black text-lg leading-tight">PARK MANAGER</p>
            <p className="text-blue-400 text-xs font-bold">PARKING MANAGEMENT SYSTEM</p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white border-2 border-gray-700 p-8">
          <h2 className="text-base font-black uppercase tracking-widest text-gray-900 mb-6">
            Sign In
          </h2>
          <form onSubmit={handleSubmit((data) => login(data))} className="space-y-4">
            <Input
              {...register('email')}
              label="Email Address"
              type="email"
              placeholder="admin@example.com"
              error={errors.email?.message}
              autoComplete="email"
            />
            <Input
              {...register('password')}
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              autoComplete="current-password"
            />
            <Button
              type="submit"
              loading={isLoggingIn}
              className="w-full justify-center py-3 mt-2"
            >
              SIGN IN
            </Button>
          </form>
          <p className="text-xs text-gray-400 mt-6 text-center">
            Default: admin@example.com / admin123
          </p>
        </div>
      </div>
    </div>
  )
}
