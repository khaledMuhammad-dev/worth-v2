'use client'
import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '@/lib/firebase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AuthTransitionOverlay } from '@/components/admin/shared/AuthTransitionOverlay'

const loginSchema = z.object({
  email:    z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})
type LoginValues = z.infer<typeof loginSchema>

const FIREBASE_ERRORS: Record<string, string> = {
  'auth/user-not-found':     'Invalid email or password',
  'auth/wrong-password':     'Invalid email or password',
  'auth/invalid-credential': 'Invalid email or password',
  'auth/too-many-requests':  'Too many attempts. Try again later.',
  'auth/user-disabled':      'Account has been disabled',
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const reason = searchParams.get('reason')

  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError]   = useState('')
  const [isLoading, setIsLoading]       = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema) as never,
  })

  async function onSubmit(values: LoginValues) {
    setServerError('')
    setIsLoading(true)

    try {
      const credential = await signInWithEmailAndPassword(auth, values.email, values.password)
      const idToken = await credential.user.getIdToken()

      const res = await fetch('/api/admin/auth/session', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ idToken }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setServerError(data.error === 'Account disabled'
          ? 'Account has been disabled'
          : 'Login failed. Please try again.')
        await auth.signOut()
        return
      }

      router.push('/admin')
      router.refresh()
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? ''
      setServerError(FIREBASE_ERRORS[code] ?? 'Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
    {isLoading && <AuthTransitionOverlay message="Signing in…" />}
    <div className="min-h-screen bg-surface dark:bg-sop-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-3xl font-bold text-primary">Worth</span>
          <p className="text-sm text-muted-foreground dark:text-sop-muted mt-1">Admin Panel</p>
        </div>

        <Card className="p-6 dark:bg-sop-surface dark:border-sop-border">
          <h1 className="text-xl font-semibold mb-6 text-center dark:text-sop-foreground">
            Sign in to your account
          </h1>

          {reason === 'session_expired' && (
            <div className="flex items-center gap-2 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 text-yellow-800 dark:text-yellow-300 px-3 py-2 text-sm mb-4">
              <AlertCircle className="h-4 w-4 shrink-0" />
              Your session expired. Please sign in again.
            </div>
          )}

          {serverError && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 px-3 py-2 text-sm mb-4">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@worth.agency"
                autoComplete="email"
                {...register('email')}
                className={cn(errors.email && 'border-red-500')}
              />
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="********"
                  autoComplete="current-password"
                  {...register('password')}
                  className={cn('pe-10', errors.password && 'border-red-500')}
                />
                <button
                  type="button"
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <><Loader2 className="h-4 w-4 animate-spin me-2" />Signing in...</>
              ) : 'Sign In'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
    </>
  )
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-surface dark:bg-sop-bg flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
