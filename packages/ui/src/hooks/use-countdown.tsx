import { useTranslate } from '@colanode/ui/contexts/translate';
import { useState, useEffect } from 'react';

const formatTime = (seconds: number, t: (text: string) => string): string => {
  if (seconds <= 0) return t('This code has expired');
  const minutes = Math.floor(seconds / 60);
  const remainingSecs = seconds % 60;
  return `${t('This code expires in')} ${minutes}:${remainingSecs.toString().padStart(2, '0')}`;
};

export const useCountdown = (dateArg: string): [number, string] => {
  const t = useTranslate();
  const date = new Date(dateArg);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  useEffect(() => {
    const initialSeconds = Math.max(
      0,
      Math.floor((date.getTime() - Date.now()) / 1000)
    );
    setRemainingSeconds(initialSeconds);

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 0) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [date]);

  return [remainingSeconds, formatTime(remainingSeconds, t)];
};
