export function secret(name: string): string {
  const value = process.env[name];
  if (!value?.trim()) {
    throw new Error(`Missing secret ${name}. Set it in .env or the environment.`);
  }
  return value;
}
