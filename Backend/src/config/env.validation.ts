const REQUIRED_ENV_VARS = ['DATABASE_URL', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'];

export function validate(config: Record<string, unknown>) {
  const missing = REQUIRED_ENV_VARS.filter(
    (key) => !String(config[key] ?? '').trim(),
  );

  if (missing.length) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}`,
    );
  }

  return config;
}
