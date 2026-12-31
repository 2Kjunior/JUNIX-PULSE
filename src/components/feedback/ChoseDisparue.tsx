/** La page d'une chose qui n'existe plus (fiche 078) : on le dit, et on peut en sortir. */

import { useRouter } from 'expo-router';

import { ErrorState } from '@/components/feedback/States';
import { useT } from '@/i18n';

export function ChoseDisparue() {
  const t = useT();
  const router = useRouter();
  return (
    <ErrorState
      title={t('gone.title')}
      message={t('gone.message')}
      retryLabel={t('notFound.home')}
      onRetry={() => router.replace('/')}
      testID="chose-disparue"
    />
  );
}
