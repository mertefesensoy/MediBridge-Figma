import { useState, useEffect, useCallback } from 'react';
import { CreditCard } from 'lucide-react';

interface AutoLockScreenProps {
  timeout: number; // in seconds
  onUnlock: () => void;
}

export function AutoLockScreen({ timeout, onUnlock }: AutoLockScreenProps) {
  const [isLocked, setIsLocked] = useState(false);
  const [autoAdvanceTimer, setAutoAdvanceTimer] = useState(3);
  const [lastActivity, setLastActivity] = useState(Date.now());

  const resetActivity = useCallback(() => {
    setLastActivity(Date.now());
    if (isLocked) {
      setIsLocked(false);
    }
  }, [isLocked]);

  // Track user activity
  useEffect(() => {
    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart'];

    events.forEach(event => {
      window.addEventListener(event, resetActivity);
    });

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, resetActivity);
      });
    };
  }, [resetActivity]);

  // Check for inactivity
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const timeSinceActivity = (now - lastActivity) / 1000;

      if (timeSinceActivity >= timeout && !isLocked) {
        setIsLocked(true);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lastActivity, timeout, isLocked]);

  // Auto-advance timer for unlock
  useEffect(() => {
    if (isLocked) {
      setAutoAdvanceTimer(3);

      const interval = setInterval(() => {
        setAutoAdvanceTimer(prev => {
          if (prev <= 0) return 0;
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isLocked]);

  // Handle auto-unlock
  useEffect(() => {
    if (isLocked && autoAdvanceTimer === 0) {
      handleUnlock();
    }
  }, [isLocked, autoAdvanceTimer]);

  const handleUnlock = () => {
    setIsLocked(false);
    onUnlock();
  };

  if (!isLocked) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center"
      style={{
        background: 'linear-gradient(to bottom, #E8F2FB, #D5E8F0)',
      }}
    >
      <div
        className="rounded-lg shadow-2xl p-8"
        style={{ backgroundColor: 'var(--mb-surface-card)', width: '480px' }}
      >
        {/* Lock Icon */}
        <div className="text-center mb-6">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: 'var(--mb-accent)' }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'var(--mb-primary)' }}
            >
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          </div>
          <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--mb-text)' }}>
            Oturum Kilitli
          </h1>
          <p className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
            Devam etmek için rozetinizi okutun veya şifrenizi girin
          </p>
        </div>

        {/* Badge Tap Area */}
        <div className="mb-6">
          <div className="flex flex-col items-center">
            <div className="relative w-32 h-32 flex items-center justify-center">
              {/* Pulsing rings */}
              <div
                className="absolute inset-0 rounded-full animate-ping"
                style={{
                  backgroundColor: 'var(--mb-primary)',
                  opacity: 0.1,
                  animationDuration: '2s',
                }}
              />
              <div
                className="absolute inset-4 rounded-full animate-ping"
                style={{
                  backgroundColor: 'var(--mb-primary)',
                  opacity: 0.2,
                  animationDuration: '1.5s',
                }}
              />
              <div
                className="relative w-16 h-16 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--mb-primary)' }}
                onClick={handleUnlock}
              >
                <CreditCard className="w-8 h-8 text-white" />
              </div>
            </div>

            <p className="text-sm mt-4" style={{ color: 'var(--mb-text-muted)' }}>
              Rozetinizi okuyucuya yaklaştırın
            </p>
            <p className="text-xs mt-2" style={{ color: 'var(--mb-text-muted)' }}>
              Otomatik kilit açma: {autoAdvanceTimer} saniye
            </p>
          </div>
        </div>

        {/* Manual Unlock Button */}
        <button
          onClick={handleUnlock}
          className="w-full py-3 rounded-lg font-medium"
          style={{ backgroundColor: 'var(--mb-primary)', color: 'white' }}
        >
          Kilidi Aç
        </button>
      </div>
    </div>
  );
}
