import { redirect } from 'next/navigation';

/**
 * Callback page after Clerk authentication
 */
export default function AuthCallbackPage() {
  redirect('/dashboard');
}
