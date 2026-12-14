import { Alert, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material'
import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router'
import { ApiError } from '../api'
import { useAuth } from './AuthContext'
import { validateCredentials } from './validation'

/** Login and registration share the form; registration only adds the name field. */
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register'
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const redirectTo = (useLocation().state as { from?: string } | null)?.from ?? '/'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm({ ...form, [field]: event.target.value })

  async function submit(event: FormEvent) {
    event.preventDefault()
    const found = validateCredentials(form, isRegister)
    setErrors(found)
    setError('')
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      if (isRegister) await register(form.name.trim(), form.email.trim(), form.password)
      else await login(form.email.trim(), form.password)
      navigate(redirectTo, { replace: true })
    } catch (caught) {
      const apiError = caught as ApiError
      setErrors(apiError.fieldErrors ?? {})
      setError(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Paper component="form" onSubmit={submit} noValidate sx={{ p: { xs: 3, sm: 4 }, maxWidth: 420, mx: 'auto', mt: { sm: 4 } }}>
      <Stack spacing={2}>
        <Stack spacing={0.5}>
          <Typography variant="h5" component="h1">{isRegister ? 'Create account' : 'Sign in'}</Typography>
          <Typography color="text.secondary">
            {isRegister ? 'You need an account to place orders.' : 'Sign in to place orders and see your history.'}
          </Typography>
        </Stack>
        {error && <Alert severity="error">{error}</Alert>}
        {isRegister && (
          <TextField label="Name" value={form.name} onChange={update('name')}
            error={!!errors.name} helperText={errors.name} />
        )}
        <TextField label="Email" type="email" value={form.email} onChange={update('email')}
          error={!!errors.email} helperText={errors.email} />
        <TextField label="Password" type="password" value={form.password} onChange={update('password')}
          error={!!errors.password} helperText={errors.password} />
        <Button type="submit" variant="contained" size="large" disabled={submitting}>
          {submitting ? 'Please wait…' : isRegister ? 'Register' : 'Sign in'}
        </Button>
        <Typography variant="body2">
          {isRegister ? 'Already have an account? ' : 'New here? '}
          <Link component={RouterLink} to={isRegister ? '/login' : '/register'} state={{ from: redirectTo }}>
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </Typography>
      </Stack>
    </Paper>
  )
}
