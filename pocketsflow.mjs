/** Pocketsflow subscription portal (from their dashboard docs). */
export const PORTAL_BASE = 'https://pocketsflowbio.pocketsflow.com/portal';

export function subscriptionPortalUrl(subscriptionId, subscriptionCustomerId) {
  return `${PORTAL_BASE}/${subscriptionId}/${subscriptionCustomerId}`;
}

/**
 * Normalize webhook body — supports a few plausible shapes.
 * Docs: subscription.id, subscriptionCustomer.id, event customer.subscription.updated
 */
export function extractSubscriptionFields(body) {
  const eventType = body.type ?? body.event ?? body.name;
  const sub = body.subscription ?? body.data?.subscription;
  const subCust = body.subscriptionCustomer ?? body.data?.subscriptionCustomer;
  return {
    eventType,
    subscriptionId: sub?.id,
    subscriptionCustomerId: subCust?.id,
    status: sub?.status,
  };
}
