import { Check, Laptop, Moon, Sun } from 'lucide-react';
import { useId } from 'react';

import { AppAppearanceBreadcrumb } from '@colanode/ui/components/app/app-appearance-breadcrumb';
import { Container } from '@colanode/ui/components/layouts/containers/container';
import { Button } from '@colanode/ui/components/ui/button';
import { Label } from '@colanode/ui/components/ui/label';
import { Separator } from '@colanode/ui/components/ui/separator';
import { useLanguage } from '@colanode/ui/contexts/language';
import { useMetadata } from '@colanode/ui/hooks/use-metadata';
import { appLanguageNames, isAppLanguage } from '@colanode/ui/lib/translations';
import { cn } from '@colanode/ui/lib/utils';

const themeModeOptions = [
  { key: 'system', value: undefined, icon: Laptop },
  { key: 'light', value: 'light', icon: Sun },
  { key: 'dark', value: 'dark', icon: Moon },
] as const;

const themeColorOptions = [
  { value: 'default', color: 'oklch(0.205 0 0)' },
  { value: 'blue', color: 'oklch(0.623 0.214 259.815)' },
  { value: 'red', color: 'oklch(0.637 0.237 25.331)' },
  { value: 'rose', color: 'oklch(0.645 0.246 16.439)' },
  { value: 'orange', color: 'oklch(0.705 0.213 47.604)' },
  { value: 'green', color: 'oklch(0.723 0.219 149.579)' },
  { value: 'yellow', color: 'oklch(0.795 0.184 86.047)' },
  { value: 'violet', color: 'oklch(0.606 0.25 292.717)' },
] as const;

export const AppAppearanceContainer = () => {
  const [themeMode, setThemeMode] = useMetadata('app', 'theme.mode');
  const [themeColor, setThemeColor] = useMetadata('app', 'theme.color');
  const { language, setLanguage, messages } = useLanguage();
  const languageId = useId();

  return (
    <Container type="full" breadcrumb={<AppAppearanceBreadcrumb />}>
      <div className="max-w-4xl space-y-8">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {messages.appearance}
          </h2>
          <Separator className="mt-3" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {themeModeOptions.map((option) => {
            const isActive =
              option.value === undefined
                ? !themeMode
                : themeMode === option.value;
            const Icon = option.icon;
            const { label, title } = messages.themeModes[option.key];

            return (
              <Button
                key={option.key}
                variant="outline"
                onClick={() => {
                  setThemeMode(option.value);
                }}
                className={cn(
                  'h-10 w-full justify-start gap-2 relative',
                  isActive && 'ring-1 ring-ring border-primary'
                )}
                title={title}
              >
                <Icon className="size-5" />
                {label}
                {isActive && (
                  <Check className="size-5 absolute -top-2 -right-2 text-background bg-primary rounded-full p-0.5" />
                )}
              </Button>
            );
          })}
        </div>

        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {messages.color}
          </h2>
          <Separator className="mt-3" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 max-w-2xl">
          {themeColorOptions.map((option) => {
            const isDefault = option.value === 'default';
            const isActive = isDefault
              ? !themeColor
              : themeColor === option.value;
            const label = messages.themeColors[option.value];

            return (
              <Button
                key={option.value}
                variant="outline"
                onClick={() => {
                  setThemeColor(isDefault ? undefined : option.value);
                }}
                className={cn(
                  'h-10 justify-start gap-3 text-left relative',
                  isActive && 'ring-1 ring-ring border-primary'
                )}
                title={label}
              >
                <div
                  className="size-5 rounded-full border border-border/50 shrink-0"
                  style={{ backgroundColor: option.color }}
                />
                {label}
                {isActive && (
                  <Check className="size-5 absolute -top-2 -right-2 text-background bg-primary rounded-full p-0.5" />
                )}
              </Button>
            );
          })}
        </div>

        <div className="space-y-3">
          <Label
            htmlFor={languageId}
            className="text-2xl font-semibold tracking-tight"
          >
            {messages.language}
          </Label>
          <Separator />
          <select
            id={languageId}
            className="h-10 w-full max-w-xs rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
            value={language}
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (isAppLanguage(value)) {
                setLanguage(value);
              }
            }}
          >
            {Object.entries(appLanguageNames).map(([code, name]) => (
              <option key={code} value={code} lang={code}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </Container>
  );
};
