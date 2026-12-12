import { Alert, CircularProgress, List, ListItem, ListItemText, Paper, Stack, Typography } from '@mui/material'
import { formatPrice } from '../api'
import type { Order } from '../types'
import { useApiQuery } from '../useApiQuery'

export function OrdersPage() {
  const { data: orders, error, loading } = useApiQuery<Order[]>('/api/orders', true)

  if (loading) return <CircularProgress />
  if (error || !orders) return <Alert severity="error">{error}</Alert>
  if (orders.length === 0) return <Alert severity="info">You have no orders yet.</Alert>

  return (
    <Stack spacing={2}>
      <Typography variant="h5">My orders</Typography>
      {orders.map((order) => (
        <Paper key={order.id} sx={{ p: 2 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            <Typography sx={{ fontWeight: 'bold' }}>Order #{order.id}</Typography>
            <Typography color="text.secondary">{new Date(order.createdAt).toLocaleString()}</Typography>
          </Stack>
          <List dense>
            {order.items.map((item) => (
              <ListItem key={item.productId} disableGutters>
                <ListItemText primary={item.productName}
                  secondary={`${item.quantity} × ${formatPrice(item.unitPrice)}`} />
              </ListItem>
            ))}
          </List>
          <Typography align="right" sx={{ fontWeight: 'bold' }}>Total: {formatPrice(order.total)}</Typography>
        </Paper>
      ))}
    </Stack>
  )
}
