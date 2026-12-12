export interface User {
  id: number
  name: string
  email: string
  role: 'CUSTOMER' | 'ADMIN'
}

export interface AuthResponse {
  token: string
  user: User
}

export interface Product {
  id: number
  name: string
  description: string | null
  category: string
  price: number
}

export interface Page<T> {
  content: T[]
  page: { number: number; size: number; totalElements: number; totalPages: number }
}

export interface Order {
  id: number
  createdAt: string
  total: number
  items: { productId: number; productName: string; quantity: number; unitPrice: number }[]
}
