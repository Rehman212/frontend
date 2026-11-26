'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  AD_CONSENT_EVENT,
  AD_CONSENT_KEY,
  ADSTERRA,
  adsAllowedOnPath,
  bannerSrcDoc,
  overlayAdsAllowedOnPath,
  pickSidebarBanner,
  pickTopBanner,
  type AdBannerUnit,
} from '../lib/adsterra';

function useAdConsent() {
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        setAccepted(localStorage.getItem(AD_CONSENT_KEY) === 'accepted');
      } catch {
        setAccepted(false);
      }
    };
    read();
    window.addEventListener(AD_CONSENT_EVENT, read);
    window.addEventListener('storage', read);
    return () => {
      window.removeEventListener(AD_CONSENT_EVENT, read);
      window.removeEventListener('storage', read);
    };
  }, []);

  return accepted;
}

function AdLabel() {
  return (
    <p className="mb-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
      Advertisement
    </p>
  );
}

function IframeBanner({ unit }: { unit: AdBannerUnit }) {
  return (
    <iframe
      title="Advertisement"
      width={unit.width}
      height={unit.height}
      srcDoc={bannerSrcDoc(unit)}
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
      scrolling="no"
      style={{
        border: 0,
        overflow: 'hidden',
        display: 'block',
        width: unit.width,
        height: unit.height,
        maxWidth: '100%',
      }}
    />
  );
}

export function AdsterraTopBanner() {
  const pathname = usePathname() || '/';
  const consent = useAdConsent();
  const hostRef = useRef<HTMLDivElement>(null);
  const [unit, setUnit] = useState<AdBannerUnit | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !consent || !adsAllowedOnPath(pathname)) {
      setUnit(null);
      return;
    }
    const apply = () => setUnit(pickTopBanner(el.getBoundingClientRect().width));
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    return () => observer.disconnect();
  }, [consent, pathname]);

  if (!consent || !adsAllowedOnPath(pathname)) return null;

  return (
    <div
      ref={hostRef}
      className="border-b border-slate-200 bg-white"
      aria-label="Advertisement"
    >
      <div className="mx-auto flex max-w-[1400px] justify-center px-4 py-2 sm:px-6">
        {unit ? (
          <div>
            <AdLabel />
            <IframeBanner key={unit.key} unit={unit} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function AdsterraSidebar() {
  const pathname = usePathname() || '/';
  const consent = useAdConsent();
  const hostRef = useRef<HTMLDivElement>(null);
  const [unit, setUnit] = useState<AdBannerUnit | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !consent || !adsAllowedOnPath(pathname)) {
      setUnit(null);
      return;
    }
    const apply = () => {
      const width = el.getBoundingClientRect().width;
      if (width < 160) {
        setUnit(null);
        return;
      }
      setUnit(pickSidebarBanner(window.innerHeight));
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    window.addEventListener('resize', apply);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', apply);
    };
  }, [consent, pathname]);

  if (!consent || !adsAllowedOnPath(pathname)) return null;

  return (
    <div ref={hostRef} className="hidden lg:flex justify-center py-3" aria-label="Advertisement">
      {unit ? (
        <div>
          <AdLabel />
          <IframeBanner key={unit.key} unit={unit} />
        </div>
      ) : null}
    </div>
  );
}

export function AdsterraInContent() {
  const pathname = usePathname() || '/';
  const consent = useAdConsent();

  if (!consent || !adsAllowedOnPath(pathname)) return null;

  return (
    <div className="flex justify-center py-6" aria-label="Advertisement">
      <div>
        <AdLabel />
        <IframeBanner unit={ADSTERRA.rectangle} />
      </div>
    </div>
  );
}

export function AdsterraNativeBanner() {
  const pathname = usePathname() || '/';
  const consent = useAdConsent();

  useEffect(() => {
    if (!consent || !adsAllowedOnPath(pathname)) return;
    if (document.querySelector(`script[src="${ADSTERRA.nativeScript}"]`)) return;
    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.setAttribute('fetchpriority', 'high');
    script.src = ADSTERRA.nativeScript;
    document.body.appendChild(script);
  }, [consent, pathname]);

  if (!consent || !adsAllowedOnPath(pathname)) return null;

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6" aria-label="Advertisement">
      <AdLabel />
      <div id={ADSTERRA.nativeContainerId} />
    </div>
  );
}

export function AdsterraSmartlink() {
  const pathname = usePathname() || '/';
  const consent = useAdConsent();

  if (!consent || !adsAllowedOnPath(pathname)) return null;

  return (
    <div className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-[1400px] px-4 py-3 text-center sm:px-6">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          Sponsored
        </p>
        <a
          href={ADSTERRA.smartlink}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="text-sm font-medium text-[#2596be] hover:underline"
        >
          Sponsored advertisement
        </a>
      </div>
    </div>
  );
}

function loadOnce(src: string) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const script = document.createElement('script');
  script.setAttribute('data-cfasync', 'false');
  script.src = src;
  document.body.appendChild(script);
}

export function AdsterraGlobals() {
  const pathname = usePathname() || '/';
  const consent = useAdConsent();

  useEffect(() => {
    if (!consent || !overlayAdsAllowedOnPath(pathname)) return;
    loadOnce(ADSTERRA.popunder);
    loadOnce(ADSTERRA.socialBar);
  }, [consent, pathname]);

  return null;
}
