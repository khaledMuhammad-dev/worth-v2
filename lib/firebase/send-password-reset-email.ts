import 'server-only'

/**
 * Sends Firebase's built-in password reset email (same as client sendPasswordResetEmail).
 * Used for first-time password setup after admin creates a user without a password.
 */
export async function sendPasswordResetEmail(email: string): Promise<void> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  if (!apiKey) {
    throw new Error('Firebase API key not configured')
  }

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${apiKey}`,
    {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        requestType: 'PASSWORD_RESET',
        email:       email.toLowerCase().trim(),
      }),
    }
  )

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    const message =
      (data as { error?: { message?: string } })?.error?.message ??
      'Failed to send password reset email'
    throw new Error(message)
  }
}
