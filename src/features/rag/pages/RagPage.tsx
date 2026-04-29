import { AssistantChat } from '@/features/rag/components/AssistantChat';
import { Card } from '@/shared/ui/Card';

export function RagPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white">Product assistant</h1>
        <p className="mt-1 text-sm text-zinc-500">
          You can also open chat from the floating bubble on any page.
        </p>
      </div>

      <Card className="flex min-h-[420px] flex-col overflow-hidden">
        <AssistantChat density="comfortable" />
      </Card>
    </div>
  );
}
