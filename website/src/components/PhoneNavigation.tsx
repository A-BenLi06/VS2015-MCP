import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { AppBar, continuum, EXPO_OUT_6, PageStack, Pivot, prefersReducedMotion, turnstile, useTilt } from 'metroweb';
import { toggleSiteTheme } from './theme';

interface NavigationLink {
  label: string;
  href: string;
  current?: boolean;
}

interface NavigationGroup {
  key: string;
  label: string;
  links: NavigationLink[];
}

export interface PhoneNavigationProps {
  groups: NavigationGroup[];
  selected: string;
  appBar: { docs: string; tools: string; github: string; langUrl?: string };
  title?: string;
  lang?: 'zh-CN' | 'en';
}

const transitionKey = 'vs2015-mcp-phone-route';

function supportsMetroweb() {
  return typeof ResizeObserver === 'function'
    && typeof window.PointerEvent === 'function'
    && typeof Element.prototype.animate === 'function'
    && window.CSS?.supports('animation-timing-function', EXPO_OUT_6) === true;
}

type PageMotion = 'turnstile' | 'continuum';

function recordDestination(href: string, motion: PageMotion = 'turnstile') {
  const target = new URL(href, window.location.href);
  if (target.origin !== window.location.origin || target.pathname === window.location.pathname) return;
  try {
    sessionStorage.setItem(transitionKey, JSON.stringify({ path: target.pathname, motion }));
  } catch {
    // Navigation still works when browser storage is unavailable.
  }
}

function enterFromMetroweb() {
  let motion: unknown;
  try {
    const stored = sessionStorage.getItem(transitionKey);
    if (!stored) return;
    sessionStorage.removeItem(transitionKey);
    const destination = JSON.parse(stored);
    if (destination.path !== window.location.pathname) return;
    motion = destination.motion;
  } catch {
    return;
  }

  const heading = document.querySelector<HTMLElement>('[data-metro-enter], main h1');
  if (!heading || prefersReducedMotion()) return;
  const animation = motion === 'continuum'
    ? continuum(heading, 'forwardShow')
    : turnstile(heading, 'forwardIn');
  animation.finished.then(() => animation.cancel(), () => undefined);
  return () => animation.cancel();
}

function PivotLink({ label, href, current, motion }: NavigationLink & { motion: boolean }) {
  const { ref, handlers } = useTilt<HTMLAnchorElement>(undefined, motion);

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    recordDestination(href);
  }

  return (
    <li data-feather>
      <a
        ref={ref}
        href={href}
        className="metro-phone-link"
        aria-current={current ? 'page' : undefined}
        onClick={onClick}
        {...handlers}
      >
        {label}
      </a>
    </li>
  );
}

export default function PhoneNavigation({
  groups,
  selected,
  appBar,
  title = 'VS2015 MCP',
  lang = 'zh-CN',
}: PhoneNavigationProps) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [motion, setMotion] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, groups.findIndex((group) => group.key === selected)));
  const isEn = lang === 'en';

  useEffect(() => {
    if (!supportsMetroweb() || groups.length === 0) return;
    const shell = host.current?.closest<HTMLElement>('.metro-phone-shell');
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setMotion(!preference.matches);

    updateMotion();
    preference.addEventListener('change', updateMotion);
    setReady(true);
    if (shell) shell.dataset.metrowebReady = 'true';
    const clearTransition = enterFromMetroweb();

    return () => {
      preference.removeEventListener('change', updateMotion);
      if (shell) delete shell.dataset.metrowebReady;
      clearTransition?.();
    };
  }, [groups.length]);

  function open(href: string) {
    recordDestination(href, 'continuum');
    window.location.assign(href);
  }

  const menu = [
    { label: isEn ? 'Toggle light or dark theme' : '切换浅色或深色主题', onTap: toggleSiteTheme },
    ...(appBar.langUrl ? [{ label: isEn ? '中文版 (zh-CN)' : 'English', onTap: () => open(appBar.langUrl!) }] : []),
    { label: 'GitHub', onTap: () => open(appBar.github) },
  ];

  return (
    <div ref={host} className="metro-phone-navigation">
      {ready && (
        <>
          <nav aria-label={isEn ? 'Phone site navigation' : '手机站点导航'} className="metro-phone-pivot">
            <Pivot
              title={title}
              selected={activeIndex}
              onSelectedChange={setActiveIndex}
              items={groups.map((group) => ({
                key: group.key,
                header: group.label,
                content: (
                  <ul className="metro-phone-links">
                    {group.links.map((link) => <PivotLink key={link.href} {...link} motion={motion} />)}
                  </ul>
                ),
              }))}
            />
          </nav>
          <div className="metro-phone-appbar" role="region" aria-label={isEn ? 'Phone command bar' : '手机命令栏'}>
            <PageStack initialRoute="commands" render={() => (
              <AppBar
                buttons={[
                  { icon: 'list', label: isEn ? 'Docs' : '使用文档', onTap: () => open(appBar.docs) },
                  { icon: 'search', label: isEn ? 'Tools' : '工具参考', onTap: () => open(appBar.tools) },
                ]}
                menu={menu}
              />
            )} />
          </div>
        </>
      )}
    </div>
  );
}
