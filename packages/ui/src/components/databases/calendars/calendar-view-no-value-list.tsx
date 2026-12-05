import { InView } from 'react-intersection-observer';

import { DatabaseViewFilterAttributes, FieldAttributes } from '@colanode/core';
import { Avatar } from '@colanode/ui/components/avatars/avatar';
import { Link } from '@colanode/ui/components/ui/link';
import { useDatabaseView } from '@colanode/ui/contexts/database-view';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { useRecordsQuery } from '@colanode/ui/hooks/use-records-query';

interface CalendarViewNoValueListProps {
  filters: DatabaseViewFilterAttributes[];
  field: FieldAttributes;
}

export const CalendarViewNoValueList = ({
  filters,
  field,
}: CalendarViewNoValueListProps) => {
  const t = useTranslate();
  const view = useDatabaseView();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useRecordsQuery(filters, view.sorts);

  const records = data;

  return (
    <div className="flex flex-col gap-2 overflow-y-auto">
      {records.length === 0 && (
        <div className="text-center text-sm text-muted-foreground">
          {t('No records with no {field} value').replace('{field}', field.name)}
        </div>
      )}
      {records.map((record) => {
        const name = record.name ?? t('Unnamed');
        return (
          <Link
            from="/workspace/$userId"
            to="$nodeId"
            params={{ nodeId: record.id }}
            key={record.id}
            className="flex flex-row items-center border rounded-md p-1 gap-2 cursor-pointer hover:bg-muted"
          >
            <Avatar
              id={record.id}
              name={name}
              avatar={record.avatar}
              size="small"
            />
            <p>{name}</p>
          </Link>
        );
      })}
      <InView
        rootMargin="200px"
        onChange={(inView) => {
          if (inView && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
      ></InView>
    </div>
  );
};
