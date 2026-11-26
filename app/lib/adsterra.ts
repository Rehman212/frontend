export const AD_CONSENT_KEY = 'gdl_cookie_consent';
export const AD_CONSENT_EVENT = 'gdl-consent';

export const ADSTERRA = {
  smartlink: 'https://araplhn.org/4/5fb3ead6e0f84864f6b7047fe650643c',
  popunder: 'https://abscloud.org/1/5d77afcf63a633b32a1282601cca10ec',
  nativeScript: 'https://bauval.org/21/9e38f872a92fff3a3cfbc90fa105986b',
  nativeContainerId: 'container-9e38f872a92fff3a3cfbc90fa105986b',
  socialBar: 'https://bauval.org/14/533cb4fccbf0ad724a100be2cb01938c',
  banner728: { key: 'db0d7f2c159a423e70f17469c6253646', width: 728, height: 90 },
  banner468: { key: '67967ce190f3cf2d24668fee77f66c18', width: 468, height: 60 },
  banner320: { key: 'b7c28fbc309dd1374b737e6f087ee4f0', width: 320, height: 50 },
  sidebar300: { key: '09ac38b324990266305daeba1647a641', width: 160, height: 300 },
  sidebar600: { key: 'd9c0ca8e2c861cd457accafeb4448d75', width: 160, height: 600 },
  rectangle: { key: '5a2a6eebbef7954f1074fce668893446', width: 300, height: 250 },
} as const;

export type AdBannerUnit = {
  key: string;
  width: number;
  height: number;
};

export function adsAllowedOnPath(pathname: string) {
  return !(
    pathname.startsWith('/admin') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/signup') ||
    pathname.startsWith('/dashboard')
  );
}

export function overlayAdsAllowedOnPath(pathname: string) {
  return adsAllowedOnPath(pathname) && !pathname.startsWith('/tool');
}

export function pickTopBanner(slotWidth: number): AdBannerUnit | null {
  if (slotWidth >= 728) return ADSTERRA.banner728;
  if (slotWidth >= 468) return ADSTERRA.banner468;
  if (slotWidth >= 320) return ADSTERRA.banner320;
  return null;
}

export function pickSidebarBanner(slotHeight: number): AdBannerUnit {
  return slotHeight >= 600 ? ADSTERRA.sidebar600 : ADSTERRA.sidebar300;
}

export function bannerSrcDoc(unit: AdBannerUnit) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head><body>
<script>atOptions={key:'${unit.key}',format:'iframe',height:${unit.height},width:${unit.width},params:{}};</script>
<script data-cfasync="false" src="https://bauval.org/22/${unit.key}"></script>
</body></html>`;
}
