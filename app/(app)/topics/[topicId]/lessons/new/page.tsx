import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { LessonForm } from '@/components/lessons/lesson-form';
import { Container } from '@/components/ui/container';

export default async function NewLessonPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = await params;
  const user = await getCurrentUser();

  if (!user) {
    return <div>User not found</div>;
  }

  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: { subject: true },
  });

  if (!topic || topic.userId !== user.id) {
    return <div>Topic not found</div>;
  }

  return (
    <Container className="py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Create New Lesson
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          in {topic.title}
        </p>
      </div>

      <LessonForm topicId={topicId} />
    </Container>
  );
}
