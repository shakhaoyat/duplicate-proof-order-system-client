const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export class ApiError extends Error {
  constructor(
    message,
    { status = 0, isTimeout = false, isNetworkError = false, data = null } = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isTimeout = isTimeout;
    this.isNetworkError = isNetworkError;
    this.data = data;
  }
}

async function request(
  path,
  { method = 'GET', body, headers = {}, timeoutMs = 12000 } = {}
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal,
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      throw new ApiError(
        data?.message || `Request failed with status ${response.status}`,
        {
          status: response.status,
          data,
        }
      );
    }

    return { status: response.status, data };
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err.name === 'AbortError') {
      throw new ApiError(
        'Request timed out. Your order may still have been processed on the server — check checkout status using the same Checkout ID.',
        { isTimeout: true }
      );
    }
    throw new ApiError(
      'Network connection interrupted. Your Checkout ID has been preserved for safe retry.',
      { isNetworkError: true }
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchProducts() {
  const { data } = await request('/products');
  return data.products || [];
}

export async function registerUser({ name, email, password }) {
  const { data } = await request('/auth/register', {
    method: 'POST',
    body: { name, email, password },
  });
  return data;
}

export async function loginUser({ email, password }) {
  const { data } = await request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  return data;
}

export async function logoutUser() {
  const { data } = await request('/auth/logout', {
    method: 'POST',
  });
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await request('/auth/me');
  return data;
}

export async function placeOrder({ items, checkoutId, timeoutMs = 12000 }) {
  return request('/orders', {
    method: 'POST',
    headers: {
      'Idempotency-Key': checkoutId,
    },
    body: { items },
    timeoutMs,
  });
}

export async function checkOrderByCheckoutId({ checkoutId }) {
  return request(`/orders/checkout/${encodeURIComponent(checkoutId)}`, {
    method: 'GET',
  });
}

export async function getOrderById({ orderId }) {
  return request(`/orders/${encodeURIComponent(orderId)}`, {
    method: 'GET',
  });
}

export async function fetchUserOrders() {
  const { data } = await request('/orders');
  return data.orders || [];
}
