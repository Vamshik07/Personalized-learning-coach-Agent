import prisma from '@/lib/prisma';
import { isClerkConfigured } from '@/lib/clerk';
import { getOrCreateSimpleAuthenticatedUser } from '@/lib/simple-auth';

/**
 * Get current authenticated user from database
 */
export async function getCurrentUser() {
  if (!isClerkConfigured()) {
    return getOrCreateSimpleAuthenticatedUser();
  }

  try {
    const { auth, currentUser } = await import('@clerk/nextjs/server');
    const { userId } = await auth();

    if (!userId) {
      return null;
    }

    // Try to find the existing user record
    let user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    // Auto-create user on first authenticated request (webhook may not be set up)
    if (!user) {
      const clerkUser = await currentUser();
      if (!clerkUser) return null;

      const primaryEmail = clerkUser.emailAddresses[0]?.emailAddress;
      if (!primaryEmail) return null;

      user = await syncUserWithDatabase(
        userId,
        primaryEmail,
        clerkUser.firstName ?? undefined,
        clerkUser.lastName ?? undefined,
        clerkUser.imageUrl ?? undefined
      );
    }

    return user;
  } catch (error) {
    console.error('Error fetching current user:', error);
    return null;
  }
}

/**
 * Sync Clerk user with database
 */
export async function syncUserWithDatabase(
  clerkId: string,
  email: string,
  firstName?: string,
  lastName?: string,
  profileImage?: string
) {
  try {
    const existingUser = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (existingUser) {
      return existingUser;
    }

    const newUser = await prisma.user.create({
      data: {
        clerkId,
        email,
        firstName,
        lastName,
        profileImage,
        settings: {
          create: {
            theme: 'light',
            language: 'en',
          },
        },
      },
      include: {
        settings: true,
      },
    });

    return newUser;
  } catch (error) {
    console.error('Error syncing user with database:', error);
    throw error;
  }
}

/**
 * Verify user ownership of a resource
 */
export async function verifyUserOwnership(
  resourceUserId: string,
  requestingUserId: string
): Promise<boolean> {
  return resourceUserId === requestingUserId;
}

/**
 * Get user with all relations
 */
export async function getUserWithRelations(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      settings: true,
      subjects: {
        include: {
          topics: true,
        },
      },
      notifications: {
        orderBy: {
          createdAt: 'desc',
        },
        take: 10,
      },
    },
  });
}

/**
 * Delete user and all related data
 */
export async function deleteUserAndData(userId: string) {
  try {
    const user = await prisma.user.delete({
      where: { id: userId },
    });

    return user;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}
