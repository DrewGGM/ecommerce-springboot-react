import { Alert, Button, Card, CardActions, CardContent, Chip, CircularProgress, Grid, Pagination, Stack, TextField, Typography } from '@mui/material'
import { useState, type FormEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import { formatPrice } from '../api'
import { useCart } from '../cart/CartContext'
import type { Page, Product } from '../types'
import { useApiQuery } from '../useApiQuery'

const EMPTY_FILTERS = { name: '', category: '', minPrice: '', maxPrice: '' }

export function ProductsPage() {
  const { add } = useCart()
  const [draft, setDraft] = useState(EMPTY_FILTERS)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(0)
  const [rangeError, setRangeError] = useState('')

  const params = new URLSearchParams({ page: String(page) })
  Object.entries(filters).forEach(([key, value]) => value.trim() && params.set(key, value.trim()))
  const { data, error, loading } = useApiQuery<Page<Product>>(`/api/products?${params}`)

  function search(event: FormEvent) {
    event.preventDefault()
    const min = Number(draft.minPrice || 0)
    const max = draft.maxPrice ? Number(draft.maxPrice) : Infinity
    if (min < 0 || max < 0 || min > max) {
      setRangeError('Enter a valid price range')
      return
    }
    setRangeError('')
    setPage(0)
    setFilters(draft)
  }

  const update = (field: keyof typeof draft) => (event: { target: { value: string } }) =>
    setDraft({ ...draft, [field]: event.target.value })

  return (
    <Stack spacing={3}>
      <Stack component="form" onSubmit={search} direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <TextField label="Name" value={draft.name} onChange={update('name')} size="small" />
        <TextField label="Category" value={draft.category} onChange={update('category')} size="small" />
        <TextField label="Min price" type="number" value={draft.minPrice} onChange={update('minPrice')} size="small"
          error={!!rangeError} helperText={rangeError} slotProps={{ htmlInput: { min: 0 } }} />
        <TextField label="Max price" type="number" value={draft.maxPrice} onChange={update('maxPrice')} size="small"
          error={!!rangeError} slotProps={{ htmlInput: { min: 0 } }} />
        <Button type="submit" variant="contained">Search</Button>
        <Button onClick={() => { setDraft(EMPTY_FILTERS); setFilters(EMPTY_FILTERS); setRangeError(''); setPage(0) }}>Clear</Button>
      </Stack>

      {loading && <CircularProgress sx={{ alignSelf: 'center' }} />}
      {error && <Alert severity="error">{error}</Alert>}
      {data && data.content.length === 0 && <Alert severity="info">No products match these filters.</Alert>}

      {data && !loading && (
        <Grid container spacing={2}>
          {data.content.map((product) => (
            <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Chip label={product.category} size="small" sx={{ mb: 1 }} />
                  <Typography variant="h6">{product.name}</Typography>
                  <Typography color="primary" sx={{ fontWeight: 'bold' }}>{formatPrice(product.price)}</Typography>
                </CardContent>
                <CardActions>
                  <Button component={RouterLink} to={`/products/${product.id}`}>Details</Button>
                  <Button variant="contained" onClick={() => add(product)}>Add to cart</Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {data && data.page.totalPages > 1 && (
        <Pagination sx={{ alignSelf: 'center' }} count={data.page.totalPages} page={page + 1}
          onChange={(_, value) => setPage(value - 1)} />
      )}
    </Stack>
  )
}
