import { useEffect, useState } from 'react';
import { useTilt } from 'metroweb';
import { toggleSiteTheme } from './theme';

export default function ThemeSwitch({ lang = 'zh-CN' }: { lang?: 'zh-CN' | 'en' }) {
  const [pressed, setPressed] = useState<boolean>();
  const [motion, setMotion] = useState(false);
  const { ref, handlers } = useTilt<HTMLButtonElement>(undefined, motion);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => setPressed(root.dataset.theme === 'dark');
    const observer = new MutationObserver(update);
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setMotion(typeof Element.prototype.animate === 'function' && !preference.matches);

    update();
    updateMotion();
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    preference.addEventListener('change', updateMotion);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', updateMotion);
    };
  }, []);

  if (pressed === undefined) return null;

  return (
    <button
      ref={ref}
      {...handlers}
      className="metro-theme-switch"
      type="button"
      aria-pressed={pressed}
      onClick={toggleSiteTheme}
    >
      {lang === 'en' ? 'Dark theme' : '深色主题'}
    </button>
  );
}
