import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { SubjectForm } from '@/components/subjects/subject-form';
import { Container } from '@/components/ui/container';

export default async function NewSubjectPage() {
  const user = await getCurrentUser();

  if (!user) {
    return <div>User not found</div>;
  }

  return (
    <Container className="py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Create New Subject
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Add a new subject to start organizing your learning
        </p>
      </div>

      <SubjectForm />
    </Container>
  );
}
