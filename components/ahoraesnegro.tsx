'use client';

import { useEffect, useState } from 'react';

export default function BotonModoOscuro() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-bs-theme', savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
      document.documentElement.setAttribute('data-bs-theme', 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-bs-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return (
    <button
      onClick={toggleTheme}
      className={`btn btn-sm ${theme === 'dark' ? 'btn-outline-warning' : 'btn-outline-dark'} d-flex align-items-center gap-2`}
      title="Cambiar tema"
    >
      {theme === 'dark' ? (
        <>
          <span>☀️</span> Modo Claro
        </>
      ) : (
        <>
          <span>🌙</span> Modo Oscuro
        </>
      )}
    </button>
  );
}