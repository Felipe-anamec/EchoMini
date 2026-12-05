import { type NodeViewProps } from '@tiptap/core';
import {
  Trash,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Highlighter,
  AlignJustify,
  Check,
} from 'lucide-react';

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@colanode/ui/components/ui/context-menu';
import { editorColors } from '@colanode/ui/lib/editor';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { cn } from '@colanode/ui/lib/utils';

interface TableCellContextMenuProps extends NodeViewProps {
  children: React.ReactNode;
}

export const TableCellContextMenu = ({
  editor,
  node,
  updateAttributes,
  children,
}: TableCellContextMenuProps) => {
  const t = useTranslate();
  const textAlign = node.attrs.align ?? 'left';
  const backgroundColor = node.attrs.backgroundColor ?? 'default';

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuLabel>{t('Cell Actions')}</ContextMenuLabel>
        <ContextMenuSub>
          <ContextMenuSubTrigger className="flex gap-2">
            <AlignJustify className="size-4 text-muted-foreground" />
            {t('Alignment')}
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-48">
            <ContextMenuLabel>{t('Alignment')}</ContextMenuLabel>
            <ContextMenuItem
              onSelect={() => updateAttributes({ align: 'left' })}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <AlignLeft className="size-4" />
                {t('Left')}
              </div>
              {textAlign === 'left' && <Check className="size-4" />}
            </ContextMenuItem>
            <ContextMenuItem
              onSelect={() => updateAttributes({ align: 'center' })}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <AlignCenter className="size-4" />
                {t('Center')}
              </div>
              {textAlign === 'center' && <Check className="size-4" />}
            </ContextMenuItem>
            <ContextMenuItem
              onSelect={() => updateAttributes({ align: 'right' })}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <AlignRight className="size-4" />
                {t('Right')}
              </div>
              {textAlign === 'right' && <Check className="size-4" />}
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSub>
          <ContextMenuSubTrigger className="flex gap-2">
            <Highlighter className="size-4 text-muted-foreground" />
            {t('Background Color')}
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-48">
            <ContextMenuLabel>{t('Background Color')}</ContextMenuLabel>
            {editorColors.map((color) => (
              <ContextMenuItem
                key={color.color}
                onSelect={() =>
                  updateAttributes({ backgroundColor: color.color })
                }
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      'w-4 h-4 rounded border border-border',
                      color.bgClass
                    )}
                  />
                  {t(color.name)}
                </div>
                {backgroundColor === color.color && (
                  <Check className="size-4" />
                )}
              </ContextMenuItem>
            ))}
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuLabel>{t('Column Actions')}</ContextMenuLabel>
        <ContextMenuItem
          onSelect={() => {
            editor.chain().addColumnBefore().focus().run();
          }}
        >
          <ArrowLeft className="size-4" />
          {t('Insert column left')}
        </ContextMenuItem>
        <ContextMenuItem
          onSelect={() => {
            editor.chain().addColumnAfter().focus().run();
          }}
        >
          <ArrowRight className="size-4" />
          {t('Insert column right')}
        </ContextMenuItem>
        <ContextMenuItem
          onSelect={() => {
            editor.chain().focus().deleteColumn().run();
          }}
        >
          <Trash className="size-4" />
          {t('Delete column')}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuLabel>{t('Row Actions')}</ContextMenuLabel>
        <ContextMenuItem
          onSelect={() => {
            editor.chain().addRowBefore().focus().run();
          }}
        >
          <ArrowUp className="size-4" />
          {t('Insert row above')}
        </ContextMenuItem>
        <ContextMenuItem
          onSelect={() => {
            editor.chain().addRowAfter().focus().run();
          }}
        >
          <ArrowDown className="size-4" />
          {t('Insert row below')}
        </ContextMenuItem>
        <ContextMenuItem
          onSelect={() => {
            editor.chain().focus().deleteRow().run();
          }}
        >
          <Trash className="size-4" />
          {t('Delete row')}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};
