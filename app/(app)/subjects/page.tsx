import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { SubjectsList } from '@/components/subjects/subjects-list';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export const revalidate = 60;

export default async function SubjectsPage() {
  const user = await getCurrentUser();

  if (!user) {
    return <div>User not found</div>;
  }

  const subjects = await prisma.subject.findMany({
    where: { userId: user.id },
    include: {
      topics: {
        select: {
          id: true,
          masteryScore: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <Container className="py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Subjects
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage your learning subjects
          </p>
        </div>

        <Link href="/subjects/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Subject
          </Button>
        </Link>
      </div>

      <SubjectsList subjects={subjects} />
    </Container>
  );
}
