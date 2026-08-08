import React, { useEffect, useState } from 'react';
import { Link, useLocation, useRoute } from 'wouter';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

export const Breadcrumb: React.FC = () => {
  const [location] = useLocation();
  const [personalityName, setPersonalityName] = useState<string | null>(null);

  const [, personalityParams] = useRoute<{ id: string }>('/personality/:id');
  const [, queueParams] = useRoute<{ id: string }>('/queue/:id');
  const [, auctionParams] = useRoute<{ id: string }>('/auction/:id');

  const personalityId = personalityParams?.id || queueParams?.id || auctionParams?.id;

  useEffect(() => {
    if (!personalityId) {
      setPersonalityName(null);
      return;
    }
    let isMounted = true;
    async function fetchName() {
      try {
        const res = await fetch(`/api/personalities/${personalityId}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.name) {
            setPersonalityName(data.name);
          }
        }
      } catch (e) {
        console.error('Failed to load breadcrumb personality name', e);
      }
    }
    fetchName();
    return () => {
      isMounted = false;
    };
  }, [personalityId]);

  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const items: BreadcrumbItem[] = [{ label: 'Home', path: '/marketplace' }];

    if (location === '/marketplace' || location === '/') {
      items.push({ label: 'Marketplace' });
      return items;
    }

    if (location.startsWith('/personality/')) {
      items.push({ label: 'Marketplace', path: '/marketplace' });
      items.push({ label: personalityName || 'Advisor Profile' });
      return items;
    }

    if (location.startsWith('/queue/')) {
      items.push({ label: 'Marketplace', path: '/marketplace' });
      if (personalityId) {
        items.push({ label: personalityName || 'Advisor', path: `/personality/${personalityId}` });
      }
      items.push({ label: 'Priority Line' });
      return items;
    }

    if (location.startsWith('/auction/')) {
      items.push({ label: 'Marketplace', path: '/marketplace' });
      if (personalityId) {
        items.push({ label: personalityName || 'Advisor', path: `/personality/${personalityId}` });
      }
      items.push({ label: 'Live Auction' });
      return items;
    }

    if (location.startsWith('/session/')) {
      items.push({ label: 'Marketplace', path: '/marketplace' });
      items.push({ label: '1-on-1 Session' });
      return items;
    }

    if (location === '/recordings') {
      items.push({ label: 'Recordings' });
      return items;
    }

    if (location === '/group-sessions') {
      items.push({ label: 'Group Sessions' });
      return items;
    }

    if (location === '/creator') {
      items.push({ label: 'Creator Studio' });
      return items;
    }

    if (location === '/social') {
      items.push({ label: 'Social Dashboard' });
      return items;
    }

    if (location === '/subscriptions') {
      items.push({ label: 'Subscriptions' });
      return items;
    }

    if (location === '/payouts') {
      items.push({ label: 'Payouts' });
      return items;
    }

    return items;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <nav
      aria-label="Breadcrumb"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 text-xs font-mono text-white/50 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-white/5 bg-[#131110]/80 backdrop-blur-md"
      data-testid="nav-breadcrumb"
    >
      {breadcrumbs.map((item, index) => {
        const isLast = index === breadcrumbs.length - 1;
        return (
          <React.Fragment key={index}>
            {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-white/30 shrink-0" />}
            {item.path && !isLast ? (
              <Link
                href={item.path}
                className="hover:text-white transition-colors flex items-center gap-1.5 shrink-0"
              >
                {index === 0 && <Home className="w-3.5 h-3.5 text-white/40" />}
                <span>{item.label}</span>
              </Link>
            ) : (
              <span
                className={`truncate flex items-center gap-1.5 ${
                  isLast ? 'text-[#F5F2EB] font-semibold' : 'text-white/60'
                } shrink-0`}
              >
                {index === 0 && <Home className="w-3.5 h-3.5 text-white/40" />}
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
