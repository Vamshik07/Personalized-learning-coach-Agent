import { auth, currentUser } from '@clerk/nextjs/server';
import { syncUserWithDatabase } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/api-response';

/**
 * Manually sync current user to database
 */
export async function POST() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return errorResponse('Unauthorized', 'User not authenticated', 401);
    }

    const clerkUser = await currentUser();
    if (!clerkUser) {
      return errorResponse('User not found', 'Clerk user not found', 404);
    }

    const email = clerkUser.emailAddresses[0]?.emailAddress;
    if (!email) {
      return errorResponse('Email not found', 'Clerk user has no email address', 400);
    }

    const dbUser = await syncUserWithDatabase(
      userId,
      email,
      clerkUser.firstName || undefined,
      clerkUser.lastName || undefined,
      clerkUser.imageUrl || undefined
    );

    return successResponse(dbUser, 'User synced successfully');
  } catch (error) {
    console.error('Auth sync error:', error);
    return errorResponse('Internal server error', 500);
  }
}
