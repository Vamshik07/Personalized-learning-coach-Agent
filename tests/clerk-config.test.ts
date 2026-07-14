import { describe, expect, it } from 'vitest';
import { isClerkConfigured } from '@/lib/clerk';

describe('isClerkConfigured', () => {
  it('returns false for placeholder values', () => {
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'pk_test_replace_me';
    expect(isClerkConfigured()).toBe(false);
  });

  it('returns false in development mode even with a valid-looking key', () => {
    process.env.NODE_ENV = 'development';
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'pk_live_1234567890abc';
    expect(isClerkConfigured()).toBe(false);
  });

  it('returns true for a valid-looking publishable key in production', () => {
    process.env.NODE_ENV = 'production';
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'pk_live_1234567890abc';
    expect(isClerkConfigured()).toBe(true);
  });
});
