import { useEffect, useState } from 'react';
import { useTilt } from 'metroweb';
import { toggleSiteTheme } from './theme';

export default function ThemeSwitch() {
  const [pressed, setPressed] = useState(false);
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

  return (
    <button
      ref={ref}
      {...handlers}
      className="metro-theme-switch"
      type="button"
      aria-pressed={pressed}
      aria-label={pressed ? '当前为深色主题，点击切换到浅色主题' : '当前为浅色主题，点击切换到深色主题'}
      onClick={toggleSiteTheme}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
        {pressed
          ? <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
          : <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />}
      </svg>
      <span>{pressed ? '深色' : '浅色'}</span>
    </button>
  );
}
