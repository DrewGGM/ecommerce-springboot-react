import { Alert, Button, Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material'
import { Link as RouterLink, useParams } from 'react-router'
import { formatPrice } from '../api'
import { useCart } from '../cart/CartContext'
import type { Product } from '../types'
import { useApiQuery } from '../useApiQuery'

export function ProductDetailPage() {
  const { id } = useParams()
  const { add } = useCart()
  const { data: product, error, loading } = useApiQuery<Product>(`/api/products/${id}`)

  if (loading) return <CircularProgress />
  if (error || !product) return <Alert severity="error">{error}</Alert>

  return (
    <Paper sx={{ p: 4 }}>
      <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
        <Chip label={product.category} size="small" />
        <Typography variant="h4">{product.name}</Typography>
        <Typography variant="h5" color="primary">{formatPrice(product.price)}</Typography>
        {product.description && <Typography>{product.description}</Typography>}
        <Stack direction="row" spacing={2}>
          <Button variant="contained" onClick={() => add(product)}>Add to cart</Button>
          <Button component={RouterLink} to="/">Back to products</Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
