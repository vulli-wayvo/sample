'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Pause, Play } from 'lucide-react';
import { useTableauReportData } from './hooks/use-data-context';

export default function CountdownTimer({ clientName: _clientName }: { clientName: string }) {
  const [timeLeft, setTimeLeft] = useState(300);
  const [isPaused, setIsPaused] = useState(false);

  const { refresh } = useTableauReportData();

  const refreshStores = useCallback(async () => {
    await refresh();
  }, [refresh]);

  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          refreshStores();
          return 300;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, refreshStores]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
      .toString()
      .padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className="group relative w-fit text-sm">
      <span className="">Auto Refresh: Time Remaining </span>
      <span className="rounded-lg border-black bg-white font-mono text-2xl text-black transition-opacity group-hover:opacity-0">
        {formatTime(timeLeft)}
      </span>

      <div className="absolute inset-0 flex items-center justify-end pr-4 opacity-0 transition-opacity group-hover:opacity-100">
        {isPaused ? (
          <Button variant="outline" size="icon" onClick={() => setIsPaused(false)}>
            <Play className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="outline" size="icon" onClick={() => setIsPaused(true)}>
            <Pause className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
