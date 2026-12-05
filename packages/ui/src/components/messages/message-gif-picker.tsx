import { ImagePlay } from 'lucide-react';
import { useState } from 'react';

import { useTranslate } from '@colanode/ui/contexts/translate';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@colanode/ui/components/ui/popover';

export const MessageGifPicker = () => {
  const t = useTranslate();
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger asChild>
        <span className="cursor-pointer">
          <ImagePlay size={20} />
        </span>
      </PopoverTrigger>
      <PopoverContent
        className="mr-6 h-128 w-128 overflow-hidden p-2"
        side="bottom"
      >
        <p>{t('coming soon.')}</p>
      </PopoverContent>
    </Popover>
  );
};
