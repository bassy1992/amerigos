export type Product = {
  id: number
  name: string
  price: number
  old: number
  category: string
  image: string
  badge: string
  rating: string
  reviews: string
  description: string
}

type ApiProduct = Omit<Product, 'price' | 'old'> & {
  price: string
  old: string
}

export type CartResponse = {
  items: { product: ApiProduct; quantity: number; line_total: string }[]
  count: number
  subtotal: string
  free_shipping_threshold: string
}

export type CheckoutResponse = {
  demo: true
  order_placed: true
  order_recorded: true
  order_id: number
  order_number: string
  status: string
  payment_status: string
  charged: false
  count: number
  subtotal: string
  shipping: string
  tax: string
  total: string
  message: string
}

export type CheckoutCustomer = {
  first: string
  last: string
  email: string
  street: string
  city: string
  state: string
  zip: string
}

type DeliveryPreference = { method: string; zip: string }

let csrfTokenRequest: Promise<string> | undefined

async function getCsrfToken() {
  if (!csrfTokenRequest) {
    csrfTokenRequest = fetch('/api/csrf/', { credentials: 'same-origin' })
      .then(async response => {
        if (!response.ok) {
          throw new Error(`Could not initialize a secure API session (${response.status}).`)
        }
        const result: { csrfToken: string } = await response.json()
        return result.csrfToken
      })
      .catch(error => {
        csrfTokenRequest = undefined
        if (error instanceof TypeError) {
          throw new Error('Cannot reach the Django API. Start the backend on port 8000 and reload.')
        }
        throw error
      })
  }
  return csrfTokenRequest
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  const method = (init.method || 'GET').toUpperCase()
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method)) {
    headers.set('X-CSRFToken', await getCsrfToken())
  }

  let response: Response
  try {
    response = await fetch(`/api/${path}`, {
      ...init,
      method,
      headers,
      credentials: 'same-origin',
    })
  } catch {
    throw new Error('Cannot reach the Django API. Start the backend on port 8000 and reload.')
  }

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(
      typeof payload?.error === 'string'
        ? payload.error
        : `The Django API returned an error (${response.status}).`,
    )
  }
  return payload as T
}

function parseProduct(product: ApiProduct): Product {
  return {
    ...product,
    price: Number(product.price),
    old: Number(product.old),
  }
}

export function cartQuantities(cart: CartResponse): Record<number, number> {
  return Object.fromEntries(cart.items.map(item => [item.product.id, item.quantity]))
}

export const api = {
  async getProducts(filters: {
    q?: string
    category?: string
    ordering?: 'featured' | 'price_asc' | 'price_desc'
  } = {}) {
    const params = new URLSearchParams()
    if (filters.q) params.set('q', filters.q)
    if (filters.category) params.set('category', filters.category)
    if (filters.ordering) params.set('ordering', filters.ordering)
    const query = params.size ? `?${params.toString()}` : ''
    const result = await request<{ results: ApiProduct[] }>(`products/${query}`)
    return result.results.map(parseProduct)
  },
  getCart() {
    return request<CartResponse>('cart/')
  },
  addCartItem(productId: number, quantity: number) {
    return request<CartResponse>('cart/items/', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity }),
    })
  },
  setCartItem(productId: number, quantity: number) {
    return request<CartResponse>(`cart/items/${productId}/`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    })
  },
  removeCartItem(productId: number) {
    return request<CartResponse>(`cart/items/${productId}/`, { method: 'DELETE' })
  },
  clearCart() {
    return request<CartResponse>('cart/', { method: 'DELETE' })
  },
  async getFavorites() {
    const result = await request<{ results: ApiProduct[] }>('favorites/')
    return result.results.map(product => product.id)
  },
  async setFavorite(productId: number, saved: boolean) {
    const result = saved
      ? await request<{ results: ApiProduct[] }>('favorites/', {
          method: 'POST',
          body: JSON.stringify({ product_id: productId }),
        })
      : await request<{ results: ApiProduct[] }>(`favorites/${productId}/`, {
          method: 'DELETE',
        })
    return result.results.map(product => product.id)
  },
  getDeliveryPreference() {
    return request<DeliveryPreference>('delivery-preference/')
  },
  saveDeliveryPreference(preference: DeliveryPreference) {
    return request<DeliveryPreference>('delivery-preference/', {
      method: 'PUT',
      body: JSON.stringify(preference),
    })
  },
  checkout(
    shippingSpeed: 'standard' | 'express',
    customer: CheckoutCustomer,
  ) {
    return request<CheckoutResponse>('checkout/', {
      method: 'POST',
      body: JSON.stringify({
        acknowledged: true,
        shipping_speed: shippingSpeed,
        first_name: customer.first,
        last_name: customer.last,
        email: customer.email,
        street: customer.street,
        city: customer.city,
        state: customer.state,
        zip: customer.zip,
      }),
    })
  },
}
