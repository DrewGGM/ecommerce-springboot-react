import { Alert, Box, Button, CircularProgress, Divider, Paper, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router'
import { formatPrice } from '../api'
import type { Order } from '../types'
import { useApiQuery } from '../useApiQuery'

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))

export function OrdersPage() {
  const { data: orders, error, loading } = useApiQuery<Order[]>('/api/orders', true)

  if (loading) return <CircularProgress />
  if (error || !orders) return <Alert severity="error">{error}</Alert>
  if (orders.length === 0) {
    return (
      <Stack spacing={2} sx={{ alignItems: 'center', py: 8, textAlign: 'center' }}>
        <Typography variant="h5" component="h1">You have no orders yet</Typography>
        <Typography color="text.secondary">Orders you place will appear here.</Typography>
        <Button variant="contained" component={RouterLink} to="/">Browse products</Button>
      </Stack>
    )
  }

  return (
    <Stack spacing={3} sx={{ maxWidth: 760 }}>
      <Typography variant="h4" component="h1">My orders</Typography>
      {orders.map((order) => (
        <Paper key={order.id}>
          <Stack direction="row" sx={{ p: 2, justifyContent: 'space-between', alignItems: 'baseline', bgcolor: 'background.default' }}>
            <Typography sx={{ fontWeight: 700 }}>Order #{order.id}</Typography>
            <Typography variant="body2" color="text.secondary">{formatDate(order.createdAt)}</Typography>
          </Stack>
          <Divider />
          <Box sx={{ px: 2, py: 1 }}>
            {order.items.map((item) => (
              <Stack key={item.productId} direction="row" spacing={2} sx={{ py: 1, justifyContent: 'space-between' }}>
                <Typography>
                  {item.productName}
                  <Typography component="span" color="text.secondary"> × {item.quantity}</Typography>
                </Typography>
                <Typography>{formatPrice(item.quantity * item.unitPrice)}</Typography>
              </Stack>
            ))}
          </Box>
          <Divider />
          <Stack direction="row" sx={{ p: 2, justifyContent: 'space-between' }}>
            <Typography sx={{ fontWeight: 700 }}>Total</Typography>
            <Typography sx={{ fontWeight: 700 }}>{formatPrice(order.total)}</Typography>
          </Stack>
        </Paper>
      ))}
    </Stack>
  )
}
