export function isClerkConfigured(): boolean {
  const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() || '';

  return Boolean(
    clerkPublishableKey &&
      !clerkPublishableKey.includes('replace_me') &&
      !clerkPublishableKey.includes('your-key') &&
      clerkPublishableKey.startsWith('pk_')
  );
}

export function getClerkPublishableKey(): string | undefined {
  const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() || '';

  return isClerkConfigured() ? clerkPublishableKey : undefined;
}
