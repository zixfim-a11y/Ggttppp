import crypto from 'node:crypto';

export function resolveSessionSecret(env: NodeJS.ProcessEnv): string {
  const configuredSecret = env['SESSION_SECRET']?.trim();
  if (configuredSecret && configuredSecret.length >= 16) {
    return configuredSecret;
  }

  if (env['NODE_ENV'] === 'production') {
    if (configuredSecret) {
      throw new Error('SESSION_SECRET must be at least 16 characters in production.');
    }

    const databaseUrl = env['DATABASE_URL']?.trim();
    const renderServiceId = env['RENDER_SERVICE_ID']?.trim();

    if (databaseUrl && renderServiceId) {
      return crypto
        .createHmac('sha256', databaseUrl)
        .update(`hourdrop-session-secret-v1:${renderServiceId}`)
        .digest('hex');
    }

    throw new Error(
      'Set SESSION_SECRET (>= 16 chars), or configure DATABASE_URL and RENDER_SERVICE_ID in production.'
    );
  }

  return crypto.randomBytes(32).toString('hex');
}
