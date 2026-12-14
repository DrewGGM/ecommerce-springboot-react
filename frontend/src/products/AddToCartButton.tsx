import { Button, Snackbar } from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import { useCart } from '../cart/CartContext'
import type { Product } from '../types'

export function AddToCartButton({ product, fullWidth }: { product: Product; fullWidth?: boolean }) {
  const { add } = useCart()
  const [added, setAdded] = useState(false)

  return (
    <>
      <Button variant="contained" fullWidth={fullWidth} onClick={() => { add(product); setAdded(true) }}>
        Add to cart
      </Button>
      <Snackbar open={added} autoHideDuration={3000} onClose={() => setAdded(false)}
        message={`${product.name} added to cart`}
        action={<Button color="inherit" size="small" component={RouterLink} to="/cart">View cart</Button>} />
    </>
  )
}
