import { Alert, Button, Divider, List, ListItem, ListItemText, Paper, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError, apiFetch, formatPrice } from '../api'
import { useAuth } from '../auth/AuthContext'
import { useCart } from './CartContext'

export function CartPage() {
  const { items, total, remove, clear } = useCart()
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function checkout() {
    if (!token) {
      navigate('/login', { state: { from: '/cart' } })
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await apiFetch('/api/orders', {
        method: 'POST',
        token,
        body: { items: items.map((item) => ({ productId: item.product.id, quantity: item.quantity })) },
      })
      clear()
      navigate('/orders')
    } catch (caught) {
      const apiError = caught as ApiError
      if (apiError.status === 401) logout()
      setError(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) return <Alert severity="info">Your cart is empty.</Alert>

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>Shopping cart</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <List>
        {items.map(({ product, quantity }) => (
          <ListItem key={product.id} divider
            secondaryAction={<Button color="error" onClick={() => remove(product.id)}>Remove</Button>}>
            <ListItemText primary={product.name}
              secondary={`${quantity} × ${formatPrice(product.price)} = ${formatPrice(quantity * product.price)}`} />
          </ListItem>
        ))}
      </List>
      <Divider sx={{ my: 2 }} />
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">Total: {formatPrice(total)}</Typography>
        <Button variant="contained" onClick={checkout} disabled={submitting}>
          {submitting ? 'Placing order…' : token ? 'Place order' : 'Sign in to order'}
        </Button>
      </Stack>
    </Paper>
  )
}
