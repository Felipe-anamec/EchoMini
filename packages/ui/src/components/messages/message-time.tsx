import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { useTranslationLanguage } from '@colanode/ui/contexts/translate';
import { LocalMessageNode } from '@colanode/client/types';
import { formatDate, timeAgo } from '@colanode/core';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@colanode/ui/components/ui/tooltip';

interface MessageTimeProps {
  message: LocalMessageNode;
}

export const MessageTime = ({ message }: MessageTimeProps) => {
  const language = useTranslationLanguage();
  const date = new Date(message.createdAt);
  const relative = language === 'es-419' && !Number.isNaN(date.getTime())
    ? formatDistanceToNow(date, { locale: es, addSuffix: true })
    : timeAgo(message.createdAt);
  const absolute = language === 'es-419' && !Number.isNaN(date.getTime())
    ? date.toLocaleString('es-419', { dateStyle: 'medium', timeStyle: 'short' })
    : formatDate(message.createdAt);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="ml-2 text-xs text-muted-foreground">
          {relative}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <span className="text-sm shadow-md">
          {absolute}
        </span>
      </TooltipContent>
    </Tooltip>
  );
};
