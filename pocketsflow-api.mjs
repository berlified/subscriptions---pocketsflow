const API_BASE = 'https://api.pocketsflow.com';

/**
 * @param {string} apiKey
 * @param {string} path
 * @param {{ method?: string, body?: object }} opts
 */
async function apiRequest(apiKey, path, opts = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: opts.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }

  if (!res.ok) {
    const err = new Error(
      json.message || json.error || `Pocketsflow API ${res.status}`
    );
    err.status = res.status;
    err.body = json;
    throw err;
  }

  return json;
}

export function normalizeProductList(json) {
  if (Array.isArray(json)) return json;
  if (json?.products && Array.isArray(json.products)) return json.products;
  if (json?.data?.products) return json.data.products;
  if (json?.data && Array.isArray(json.data)) return json.data;
  return [];
}

/** API often returns `_id`; expose `id` for clients. */
export function normalizeProduct(p) {
  if (!p || typeof p !== 'object') return p;
  const id = p.id ?? p._id;
  return id ? { ...p, id } : p;
}

export async function listProducts(apiKey) {
  const json = await apiRequest(apiKey, '/products');
  const raw = normalizeProductList(json);
  return raw.map((p) => normalizeProduct(p));
}

export async function createProduct(apiKey, payload) {
  return apiRequest(apiKey, '/products', { method: 'POST', body: payload });
}

/**
 * @returns {Promise<{ id?: string, url: string }>}
 * @deprecated Production API currently returns 404 for POST /checkout/sessions; use {@link getHostedCheckoutUrl} instead.
 */
export async function createCheckoutSession(apiKey, payload) {
  const json = await apiRequest(apiKey, '/checkout/sessions', {
    method: 'POST',
    body: payload,
  });
  const url = json.url || json.checkoutUrl;
  if (!url) {
    const err = new Error('Checkout session did not return a URL');
    err.body = json;
    throw err;
  }
  return { id: json.id, url };
}

/**
 * Hosted checkout URL (see Pocketsflow docs: "Direct Checkout URL" → /checkout/[product-id]).
 * The REST route POST /checkout/sessions is not available on api.pocketsflow.com (404); buyers use the web app instead.
 *
 * @param {string} apiKey
 * @param {string} productId
 * @param {{ subdomain?: string }} [opts]
 */
export async function getHostedCheckoutUrl(apiKey, productId, opts = {}) {
  let subdomain =
    opts.subdomain ?? process.env.POCKETSFLOW_SUBDOMAIN ?? '';

  if (!subdomain && apiKey) {
    try {
      const me = await apiRequest(apiKey, '/users/me');
      subdomain = me.subdomain || me.user?.subdomain || '';
    } catch {
      /* fall through to public host */
    }
  }

  const origin = subdomain
    ? `https://${subdomain}.pocketsflow.com`
    : 'https://www.pocketsflow.com';

  return `${origin}/checkout/${encodeURIComponent(productId)}`;
}
