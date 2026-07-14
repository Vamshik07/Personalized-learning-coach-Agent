import prisma from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { TopicForm } from '@/components/topics/topic-form';
import { Container } from '@/components/ui/container';
import { getCurrentUser } from '@/lib/db';

interface EditTopicPageProps {
  params: Promise<{ topicId: string }>;
}

export default async function EditTopicPage({ params }: EditTopicPageProps) {
  const { topicId } = await params;
  const user = await getCurrentUser();

  if (!user) {
    return <div className="p-8 text-center text-red-500">Unauthorized</div>;
  }

  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
  });

  if (!topic || topic.userId !== user.id) {
    notFound();
  }

  return (
    <Container className="py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Edit Topic
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Update your topic details
        </p>
      </div>

      <TopicForm subjectId={topic.subjectId} topic={topic} />
    </Container>
  );
}
