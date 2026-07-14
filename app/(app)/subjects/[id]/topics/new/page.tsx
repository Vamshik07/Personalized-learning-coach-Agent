import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { TopicForm } from '@/components/topics/topic-form';
import { Container } from '@/components/ui/container';

export default async function NewTopicPage({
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
  });

  if (!subject || subject.userId !== user.id) {
    return <div>Subject not found</div>;
  }

  return (
    <Container className="py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Create New Topic
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">in {subject.name}</p>
      </div>

      <TopicForm subjectId={id} />
    </Container>
  );
}
