import { auth } from '@clerk/nextjs/server';
import { getCurrentUser } from '@/lib/db';
import { isClerkConfigured } from '@/lib/clerk';
import { successResponse, errorResponse } from '@/lib/api-response';
import prisma from '@/lib/prisma';
import { getSimpleAuthenticatedUser } from '@/lib/simple-auth';

/**
 * Get current user profile
 */
export async function GET(request: Request) {
  try {
    if (!isClerkConfigured()) {
      const user = await getCurrentUser();

      if (!user) {
        return errorResponse('User not found', 404);
      }

      return successResponse(user);
    }

    const user = await getCurrentUser();

    if (!user) {
      return errorResponse('User not found', 404);
    }

    return successResponse(user);
  } catch (error) {
    console.error('Profile fetch error:', error);
    return errorResponse('Internal server error', 500);
  }
}

/**
 * Update user profile
 */
export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const body = await request.json();
    const { firstName, lastName, bio, profileImage } = body;

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        firstName: firstName || undefined,
        lastName: lastName || undefined,
        bio: bio || undefined,
        profileImage: profileImage || undefined,
      },
    });

    return successResponse(updatedUser, 'Profile updated successfully');
  } catch (error) {
    console.error('Profile update error:', error);
    return errorResponse('Internal server error', 500);
  }
}
