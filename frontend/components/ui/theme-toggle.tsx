'use client';

import React, { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button className="flex items-center justify-center rounded-full w-9 h-9 border border-border/40 bg-card/50 backdrop-blur-xl">
        <span className="h-[1.2rem] w-[1.2rem] opacity-0" />
      </button>
    );
  }

  return (
    <button
      className="flex items-center justify-center rounded-full w-9 h-9 border border-border/40 bg-card/50 backdrop-blur-xl hover:bg-accent transition-colors"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      title="Toggle Theme"
    >
      {theme === 'dark' ? (
        <Sun className="h-[1.2rem] w-[1.2rem]" />
      ) : (
        <Moon className="h-[1.2rem] w-[1.2rem]" />
      )}
      <span className="sr-only">Toggle theme</span>
    </button>
  );
}
