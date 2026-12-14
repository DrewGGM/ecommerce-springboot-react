import { Alert, Box, Button, Divider, Grid, Paper, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import { ApiError, apiFetch, formatPrice } from '../api'
import { useAuth } from '../auth/AuthContext'
import { ProductSwatch } from '../products/ProductSwatch'
import { useCart } from './CartContext'

export function CartPage() {
  const { items, count, total, remove, clear } = useCart()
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

  if (items.length === 0) {
    return (
      <Stack spacing={2} sx={{ alignItems: 'center', py: 8, textAlign: 'center' }}>
        <Typography variant="h5" component="h1">Your cart is empty</Typography>
        <Typography color="text.secondary">Add products from the catalog to place an order.</Typography>
        <Button variant="contained" component={RouterLink} to="/">Browse products</Button>
      </Stack>
    )
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">Shopping cart</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <Grid container spacing={3} sx={{ alignItems: 'flex-start' }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper>
            {items.map(({ product, quantity }, index) => (
              <Box key={product.id}>
                {index > 0 && <Divider />}
                <Stack direction="row" spacing={2} sx={{ p: 2, alignItems: 'center' }}>
                  <ProductSwatch product={product} size="small" />
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600 }}>{product.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {quantity} × {formatPrice(product.price)}
                    </Typography>
                  </Box>
                  <Stack sx={{ alignItems: 'flex-end' }}>
                    <Typography sx={{ fontWeight: 600 }}>{formatPrice(quantity * product.price)}</Typography>
                    <Button color="error" size="small" onClick={() => remove(product.id)}>Remove</Button>
                  </Stack>
                </Stack>
              </Box>
            ))}
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Stack spacing={2}>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography color="text.secondary">Items</Typography>
                <Typography>{count}</Typography>
              </Stack>
              <Divider />
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Typography variant="h6">Total</Typography>
                <Typography variant="h5">{formatPrice(total)}</Typography>
              </Stack>
              <Button variant="contained" size="large" onClick={checkout} disabled={submitting}>
                {submitting ? 'Placing order…' : token ? 'Place order' : 'Sign in to order'}
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  )
}
