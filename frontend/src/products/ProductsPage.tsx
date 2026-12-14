import { Alert, Box, Button, Card, CardActionArea, CardContent, CircularProgress, Grid, Pagination, Paper, Stack, TextField, Typography } from '@mui/material'
import { useState, type FormEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import { formatPrice } from '../api'
import type { Page, Product } from '../types'
import { useApiQuery } from '../useApiQuery'
import { AddToCartButton } from './AddToCartButton'
import { ProductSwatch } from './ProductSwatch'

const EMPTY_FILTERS = { name: '', category: '', minPrice: '', maxPrice: '' }

export function ProductsPage() {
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
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Typography variant="h4" component="h1">Products</Typography>
        {data && (
          <Typography color="text.secondary">
            {data.page.totalElements} {data.page.totalElements === 1 ? 'product' : 'products'}
          </Typography>
        )}
      </Stack>

      <Paper component="form" onSubmit={search} sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'flex-start' } }}>
          <TextField label="Name" value={draft.name} onChange={update('name')} size="small" sx={{ flex: 2 }} />
          <TextField label="Category" value={draft.category} onChange={update('category')} size="small" sx={{ flex: 1.5 }} />
          <TextField label="Min price" type="number" value={draft.minPrice} onChange={update('minPrice')} size="small"
            error={!!rangeError} helperText={rangeError} slotProps={{ htmlInput: { min: 0 } }} sx={{ flex: 1 }} />
          <TextField label="Max price" type="number" value={draft.maxPrice} onChange={update('maxPrice')} size="small"
            error={!!rangeError} slotProps={{ htmlInput: { min: 0 } }} sx={{ flex: 1 }} />
          <Stack direction="row" spacing={1}>
            <Button type="submit" variant="contained" sx={{ flex: { xs: 1, md: 'none' } }}>Search</Button>
            <Button onClick={() => { setDraft(EMPTY_FILTERS); setFilters(EMPTY_FILTERS); setRangeError(''); setPage(0) }}>
              Clear
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {loading && <CircularProgress sx={{ alignSelf: 'center' }} />}
      {error && <Alert severity="error">{error}</Alert>}
      {data && data.content.length === 0 && (
        <Alert severity="info">No products match these filters. Try a wider price range or clear the filters.</Alert>
      )}

      {data && !loading && (
        <Grid container spacing={2}>
          {data.content.map((product) => (
            <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardActionArea component={RouterLink} to={`/products/${product.id}`} sx={{ flexGrow: 1, alignItems: 'stretch' }}>
                  <Box sx={{ p: 1.5, pb: 0 }}><ProductSwatch product={product} size="medium" /></Box>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">{product.category}</Typography>
                    <Typography variant="h6" component="h2" sx={{ lineHeight: 1.25 }}>{product.name}</Typography>
                  </CardContent>
                </CardActionArea>
                <Stack direction="row" sx={{ px: 2, pb: 2, justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography sx={{ fontWeight: 700, fontSize: 18 }}>{formatPrice(product.price)}</Typography>
                  <AddToCartButton product={product} />
                </Stack>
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
