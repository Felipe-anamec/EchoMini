import { ArrowDownAz } from 'lucide-react';

import { ViewSortAddPopover } from '@colanode/ui/components/databases/search/view-sort-add-popover';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { useDatabaseView } from '@colanode/ui/contexts/database-view';

export const ViewSortButton = () => {
  const t = useTranslate();
  const view = useDatabaseView();

  if (view.sorts.length > 0) {
    return (
      <button aria-label={t('Sort')}
        className="flex cursor-pointer items-center rounded-md p-1.5 hover:bg-accent"
        onClick={() => view.openSearchBar()}
      >
        <ArrowDownAz className="size-4" />
      </button>
    );
  }

  return (
    <ViewSortAddPopover>
      <button aria-label={t('Sort')} className="flex cursor-pointer items-center rounded-md p-1.5 hover:bg-accent">
        <ArrowDownAz className="size-4" />
      </button>
    </ViewSortAddPopover>
  );
};
