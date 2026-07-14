import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { syncUserWithDatabase } from '@/lib/db';

/**
 * Clerk webhook handler for user events
 */
export async function POST(request: NextRequest) {
  const headerPayload = await headers();
  const svixId = headerPayload.get('svix-id');
  const svixTimestamp = headerPayload.get('svix-timestamp');
  const svixSignature = headerPayload.get('svix-signature');

  if (!svixId || !svixTimestamp || !svixSignature) {
    return new NextResponse('Error: Missing Svix headers', {
      status: 400,
    });
  }

  const body = await request.text();
  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET || '');

  let evt: any;
  try {
    evt = wh.verify(body, {
      'svix-id': svixId,
      'svix-timestamp': svixTimestamp,
      'svix-signature': svixSignature,
    });
  } catch (err) {
    console.error('❌ Webhook verification failed:', err);
    return new NextResponse('Error: Verification error', {
      status: 400,
    });
  }

  const eventType = evt.type;

  try {
    if (eventType === 'user.created' || eventType === 'user.updated') {
      const { id, email_addresses, first_name, last_name, image_url } = evt.data;

      const primaryEmail = email_addresses?.[0]?.email_address;

      if (!primaryEmail) {
        return new NextResponse('Error: No email found', {
          status: 400,
        });
      }

      await syncUserWithDatabase(
        id,
        primaryEmail,
        first_name,
        last_name,
        image_url
      );

      console.log(`✅ User synced: ${primaryEmail}`);
    }

    if (eventType === 'user.deleted') {
      const { id } = evt.data;

      const user = await prisma.user.findUnique({
        where: { clerkId: id },
      });

      if (user) {
        await prisma.user.delete({
          where: { id: user.id },
        });

        console.log(`✅ User deleted: ${id}`);
      }
    }

    return new NextResponse('Webhook received', { status: 200 });
  } catch (error) {
    console.error('❌ Webhook processing error:', error);
    return new NextResponse('Error: Internal server error', {
      status: 500,
    });
  }
}
