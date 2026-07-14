import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { SubjectDetail } from '@/components/subjects/subject-detail';
import { Container } from '@/components/ui/container';

export async function generateStaticParams() {
  return [];
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();

  if (!user) {
    return <div>User not found</div>;
  }

  const subject = await prisma.subject.findUnique({
    where: { id },
    include: {
      topics: {
        include: {
          lessons: true,
        },
      },
    },
  });

  if (!subject || subject.userId !== user.id) {
    return <div>Subject not found</div>;
  }

  return (
    <Container className="py-8">
      <SubjectDetail subject={subject} />
    </Container>
  );
}
