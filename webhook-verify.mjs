import crypto from 'crypto';

/**
 * @param {{ webhookSecret?: string, webhookSecrets?: string[] }} options
 */
export function resolveWebhookSecrets(options, env = process.env) {
  if (options.webhookSecrets?.length) return options.webhookSecrets;
  if (options.webhookSecret) return [options.webhookSecret];
  const multi = env.WEBHOOK_SECRETS;
  if (multi) {
    return multi
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const one = env.WEBHOOK_SECRET;
  return one ? [one] : [];
}

/** Pocketsflow signs the raw request body (see Authentication & Security docs). */
export function verifyPocketsflowSignature(rawBuffer, receivedSig, secrets) {
  if (!receivedSig || !secrets.length) return false;
  for (const secret of secrets) {
    const expected = crypto
      .createHmac('sha256', secret)
      .update(rawBuffer)
      .digest('hex');
    if (expected === receivedSig) return true;
  }
  return false;
}
