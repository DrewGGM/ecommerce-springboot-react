import { Box } from '@mui/material'
import { categoryColors } from '../theme'
import type { Product } from '../types'

/** Stands in for a product photo: the product's initials on its category tint. */
export function ProductSwatch({ product, size }: { product: Product; size: 'small' | 'medium' | 'large' }) {
  const { color, tint } = categoryColors(product.category)
  const initials = product.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()
  const dimensions = {
    small: { height: 56, width: 56, fontSize: 20 },
    medium: { height: 140, width: '100%', fontSize: 56 },
    large: { height: { xs: 200, md: 320 }, width: '100%', fontSize: { xs: 72, md: 112 } },
  }[size]

  return (
    <Box aria-hidden sx={{
      ...dimensions, flexShrink: 0, display: 'grid', placeItems: 'center', bgcolor: tint, color,
      borderRadius: size === 'small' ? 2 : 3, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1,
    }}>
      {initials}
    </Box>
  )
}
