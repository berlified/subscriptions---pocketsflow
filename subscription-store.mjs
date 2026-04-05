/** In-memory store for subscription IDs from Pocketsflow webhooks (replace with Drizzle/Postgres in production). */

/** @type {Array<{ subscriptionId: string, subscriptionCustomerId: string, status: string, eventType: string, portalUrl: string, receivedAt: string }>} */
let records = [];

export function resetSubscriptionStore() {
  records = [];
}

export function getSubscriptionRecords() {
  return [...records];
}

export function recordSubscriptionSnapshot(entry) {
  records.push({
    ...entry,
    receivedAt: new Date().toISOString(),
  });
}
