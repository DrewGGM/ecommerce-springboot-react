interface CredentialsForm {
  name?: string
  email: string
  password: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Mirrors the API constraints so most mistakes are caught before the request. */
export function validateCredentials(form: CredentialsForm, requireName: boolean): Record<string, string> {
  const errors: Record<string, string> = {}
  if (requireName && !form.name?.trim()) errors.name = 'Name is required'
  if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Enter a valid email'
  if (requireName && (form.password.length < 8 || new TextEncoder().encode(form.password).length > 72)) {
    errors.password = 'Password must have 8 to 72 characters'
  } else if (!form.password) {
    errors.password = 'Password is required'
  }
  return errors
}
