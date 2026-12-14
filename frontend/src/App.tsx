import { AppBar, Badge, Box, Button, Container, Toolbar, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { Navigate, Link as RouterLink, Route, Routes, useLocation } from 'react-router'
import { useAuth } from './auth/AuthContext'
import { AuthPage } from './auth/AuthPage'
import { useCart } from './cart/CartContext'
import { CartPage } from './cart/CartPage'
import { OrdersPage } from './orders/OrdersPage'
import { ProductDetailPage } from './products/ProductDetailPage'
import { ProductsPage } from './products/ProductsPage'

function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  return user ? children : <Navigate to="/login" state={{ from: location.pathname }} replace />
}

export function App() {
  const { user, logout } = useAuth()
  const { count } = useCart()

  return (
    <>
      <AppBar position="sticky">
        <Container>
          <Toolbar disableGutters sx={{ gap: 1 }}>
            <Typography component={RouterLink} to="/"
              sx={{ color: 'primary.main', textDecoration: 'none', flexGrow: 1, fontSize: 24, fontWeight: 800, letterSpacing: '-0.04em' }}>
              Shop
            </Typography>
            {user && (
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, color: 'text.secondary', mr: 1 }}>
                Hi, {user.name}
              </Box>
            )}
            {user && <Button color="inherit" component={RouterLink} to="/orders">My orders</Button>}
            <Button color="inherit" component={RouterLink} to="/cart">
              <Badge badgeContent={count} color="secondary">Cart</Badge>
            </Button>
            {user
              ? <Button color="inherit" onClick={logout}>Sign out</Button>
              : <Button variant="contained" component={RouterLink} to="/login">Sign in</Button>}
          </Toolbar>
        </Container>
      </AppBar>
      <Container sx={{ py: { xs: 3, md: 5 } }}>
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<RequireAuth><OrdersPage /></RequireAuth>} />
          <Route path="/login" element={<AuthPage key="login" mode="login" />} />
          <Route path="/register" element={<AuthPage key="register" mode="register" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Container>
    </>
  )
}
