import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { SITE } from "../config/site";
import { getSiteSettings } from "../services/contentService";

const Ctx = createContext(SITE);
export const useSettings = () => useContext(Ctx);

export function SettingsProvider({ children }) {
  const [site, setSite] = useState(SITE);
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return; // the console never uses public site settings
    getSiteSettings()
      .then((s) => {
        const ed = s.edtech || {};
        const playStore = ed.playStoreUrl || SITE.appLinks.playStore;
        const appStore = ed.appStoreUrl || SITE.appLinks.appStore;
        const openApp = ed.learningAppUrl || SITE.appLinks.openApp;

        setSite({
          ...SITE,
          email: s.contact.email || SITE.email,
          phone: s.contact.phone || SITE.phone,
          phoneHref: `tel:${(s.contact.phone || SITE.phone).replace(/[^\d+]/g, "")}`,
          website: s.contact.website || SITE.website,
          websiteUrl: SITE.websiteUrl,
          address: s.contact.address,
          social: {
            ...SITE.social,
            ...Object.fromEntries(
              Object.entries(s.social).filter(([, v]) => v),
            ),
          },
          lms: {
            ...SITE.lms,
            organizationCode: ed.orgCode || SITE.lms.organizationCode,
            customDomainUrl: openApp || SITE.lms.customDomainUrl,
            appStoreUrl: appStore,
            playStoreUrl: playStore,
          },
          appLinks: { playStore, appStore, openApp },
          edtech: ed,
          content: {
            hero: s.hero,
            about: s.about,
            cta: s.cta,
            whyChoose: s.whyChoose,
          },
        });
      })
      .catch(() => {});
  }, [isAdmin]);

  return <Ctx.Provider value={site}>{children}</Ctx.Provider>;
}
