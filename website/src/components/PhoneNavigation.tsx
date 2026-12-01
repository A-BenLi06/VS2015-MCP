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
  appBar: {
    docs: string;
    install: string;
    tools: string;
    features: string;
    architecture: string;
    compatibility: string;
    changelog: string;
    github: string;
  };
  title?: string;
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

export default function PhoneNavigation({ groups, selected, appBar, title = 'VS2015 MCP' }: PhoneNavigationProps) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [motion, setMotion] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, groups.findIndex((group) => group.key === selected)));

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

  return (
    <div ref={host} className="metro-phone-navigation">
      {ready && (
        <>
          <nav aria-label="手机站点导航" className="metro-phone-pivot">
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
          <div className="metro-phone-appbar" role="region" aria-label="手机命令栏">
            <PageStack
              initialRoute="commands"
              render={() => (
                <AppBar
                  buttons={[
                    { icon: 'play', label: '入门', onTap: () => open(appBar.docs) },
                    { icon: 'save', label: '安装', onTap: () => open(appBar.install) },
                    { icon: 'search', label: '工具', onTap: () => open(appBar.tools) },
                  ]}
                  menu={[
                    { label: '核心能力', onTap: () => open(appBar.features) },
                    { label: '项目架构', onTap: () => open(appBar.architecture) },
                    { label: '兼容性矩阵', onTap: () => open(appBar.compatibility) },
                    { label: '更新日志', onTap: () => open(appBar.changelog) },
                    { label: '切换浅色 / 深色主题', onTap: toggleSiteTheme },
                    { label: 'GitHub 仓库', onTap: () => open(appBar.github) },
                  ]}
                />
              )}
            />
          </div>
        </>
      )}
    </div>
  );
}
