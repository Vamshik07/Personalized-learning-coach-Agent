import { randomUUID } from 'crypto';
import { cookies, headers } from 'next/headers';
import prisma from '@/lib/prisma';

export const SIMPLE_AUTH_COOKIE = 'student-session';

export async function getSimpleAuthenticatedUser() {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const sessionValue = cookieStore.get(SIMPLE_AUTH_COOKIE)?.value;

  if (sessionValue) {
    return prisma.user.findUnique({
      where: { id: sessionValue },
      include: { settings: true },
    });
  }

  const devHeaderValue = headerStore.get('x-dev-user');
  if (devHeaderValue) {
    const devUser = await prisma.user.findUnique({
      where: { clerkId: devHeaderValue },
      include: { settings: true },
    });

    if (devUser) {
      return devUser;
    }
  }

  return null;
}

export async function getOrCreateSimpleAuthenticatedUser() {
  const existingUser = await getSimpleAuthenticatedUser();
  if (existingUser) {
    return existingUser;
  }

  const fallbackUser = await createOrFindSimpleStudent('student@example.com', 'Student User');
  return fallbackUser;
}

export async function createOrFindSimpleStudent(email: string, name?: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = name?.trim() || '';
  const nameParts = trimmedName.split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] || 'Student';
  const lastName = nameParts.slice(1).join(' ') || undefined;

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: { settings: true },
  });

  if (existingUser) {
    return existingUser;
  }

  return prisma.user.create({
    data: {
      clerkId: `local:${randomUUID()}`,
      email: normalizedEmail,
      firstName,
      lastName,
      settings: {
        create: {
          theme: 'light',
          language: 'en',
        },
      },
    },
    include: { settings: true },
  });
}

export async function setSimpleAuthCookie(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set(SIMPLE_AUTH_COOKIE, userId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function clearSimpleAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SIMPLE_AUTH_COOKIE);
}
