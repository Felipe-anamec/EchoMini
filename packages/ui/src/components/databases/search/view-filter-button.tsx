import { Filter } from 'lucide-react';

import { ViewFilterAddPopover } from '@colanode/ui/components/databases/search/view-filter-add-popover';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { useDatabaseView } from '@colanode/ui/contexts/database-view';

export const ViewFilterButton = () => {
  const t = useTranslate();
  const view = useDatabaseView();

  if (view.filters.length > 0) {
    return (
      <button aria-label={t('Filter')}
        className="flex cursor-pointer items-center rounded-md p-1.5 hover:bg-accent"
        onClick={() => view.openSearchBar()}
      >
        <Filter className="size-4" />
      </button>
    );
  }

  return (
    <ViewFilterAddPopover>
      <button aria-label={t('Filter')} className="flex cursor-pointer items-center rounded-md p-1.5 hover:bg-accent">
        <Filter className="size-4" />
      </button>
    </ViewFilterAddPopover>
  );
};
