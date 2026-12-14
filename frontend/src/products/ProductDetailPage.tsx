import { Alert, Button, CircularProgress, Grid, Stack, Typography } from '@mui/material'
import { Link as RouterLink, useParams } from 'react-router'
import { formatPrice } from '../api'
import type { Product } from '../types'
import { useApiQuery } from '../useApiQuery'
import { AddToCartButton } from './AddToCartButton'
import { ProductSwatch } from './ProductSwatch'

export function ProductDetailPage() {
  const { id } = useParams()
  const { data: product, error, loading } = useApiQuery<Product>(`/api/products/${id}`)

  if (loading) return <CircularProgress />
  if (error || !product) return <Alert severity="error">{error}</Alert>

  return (
    <Stack spacing={3}>
      <Button component={RouterLink} to="/" sx={{ alignSelf: 'flex-start' }}>Back to products</Button>
      <Grid container spacing={{ xs: 3, md: 6 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ProductSwatch product={product} size="large" />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={2} sx={{ maxWidth: 480 }}>
            <Typography color="text.secondary">{product.category}</Typography>
            <Typography variant="h4" component="h1">{product.name}</Typography>
            <Typography sx={{ fontSize: 28, fontWeight: 700 }}>{formatPrice(product.price)}</Typography>
            {product.description && <Typography color="text.secondary" sx={{ fontSize: 17 }}>{product.description}</Typography>}
            <AddToCartButton product={product} fullWidth />
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  )
}
