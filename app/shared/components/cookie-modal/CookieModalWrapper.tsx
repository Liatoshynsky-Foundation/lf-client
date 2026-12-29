'use client';
import React, { useEffect, useState } from 'react';

import ConsentScript from '../google-tracking/ConsentScript';
import { CookieModal } from './modal/CookieModal';
import { CookiePreferencesModal } from './preferances/CookiePreferencesModal';
import { Cookies } from '~/types/types/common.types';

type ConsentProps = Readonly<{
  trackingId: string;
  gtmId: string;
  consent_cookie: Cookies | null;
}>;

const readConsent = (): Cookies | null => {
  const raw = document.cookie
    .split(';')
    .find((cookie) => cookie.trim().startsWith('cookie_consent='))
    ?.split('=')[1];
  if (!raw) return null;

  try {
    const consent = JSON.parse(raw);
    return typeof consent?.analytics === 'boolean' ? consent : null;
  } catch {
    return null;
  }
};

const CookieModalWrapper = ({ trackingId, gtmId, consent_cookie }: ConsentProps) => {
  const [open, setOpen] = useState(false);
  const [openPreferences, setOpenPreferences] = useState(false);
  const [collectAnalytics, setCollectAnalytics] = useState(true);
  const [consent, setConsent] = useState(consent_cookie);

  useEffect(() => {
    // A cached locale layout can predate the visitor's decision.
    const savedConsent = consent_cookie ?? readConsent();
    setConsent(savedConsent);
    setOpen(savedConsent === null);
  }, [consent_cookie]);

  if (consent?.analytics) {
    return <ConsentScript trackingId={trackingId} gtmId={gtmId} consent_cookie={consent} />;
  }
  if (consent) return null;

  const setCookies = (analytics: boolean) => {
    setConsent({ analytics });
    document.cookie = `cookie_consent=${JSON.stringify({ analytics })}; path=/; max-age=31536000`;
  };

  return openPreferences ? (
    <CookiePreferencesModal
      open={openPreferences}
      onClose={() => {
        setCollectAnalytics(false);
        setOpenPreferences(false);
      }}
      saveSettings={() => {
        setCookies(collectAnalytics);
        setOpenPreferences(false);
      }}
      checked={collectAnalytics}
      onChecked={(value) => setCollectAnalytics(value)}
    />
  ) : (
    <CookieModal
      open={open}
      onClose={() => {
        setOpen(false);
      }}
      showPreferences={() => {
        setOpenPreferences(true);
        setOpen(false);
      }}
      acceptAll={() => {
        setCookies(true);
        setOpen(false);
      }}
    />
  );
};

export default CookieModalWrapper;
