"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

import { DEFAULT_SITE_BOOTSTRAP } from "@/lib/defaultSiteBootstrap";
import {
    buildThemeStyleTagContent,
    normalizeSiteBootstrap,
} from "@/lib/siteTheme";

const SiteSettingsContext = createContext({
    bootstrap: DEFAULT_SITE_BOOTSTRAP,
    site: DEFAULT_SITE_BOOTSTRAP.site,
    theme: DEFAULT_SITE_BOOTSTRAP.theme,
    homeSummary: DEFAULT_SITE_BOOTSTRAP.home_summary,
    publicVariables: DEFAULT_SITE_BOOTSTRAP.public_variables,
    applyBootstrapPreview: () => {},
});

export function SiteSettingsProvider({ initialBootstrap, children }) {
    const [bootstrap, setBootstrap] = useState(() =>
        normalizeSiteBootstrap(initialBootstrap)
    );

    useEffect(() => {
        if (initialBootstrap) {
            setBootstrap(normalizeSiteBootstrap(initialBootstrap));
        }
    }, [initialBootstrap]);

    const applyBootstrapPreview = useCallback((nextRaw) => {
        const normalized = normalizeSiteBootstrap(nextRaw);
        setBootstrap(normalized);

        if (typeof document !== "undefined") {
            let styleEl = document.getElementById("site-theme-overrides");
            if (!styleEl) {
                styleEl = document.createElement("style");
                styleEl.id = "site-theme-overrides";
                document.head.appendChild(styleEl);
            }
            styleEl.textContent = buildThemeStyleTagContent(normalized.theme);
            if (normalized.site?.name) {
                document.title = normalized.site.name;
            }
            // Do not manually remove React-managed <link rel="icon"> nodes in document.head;
            // React 19 reconciles them safely when router.refresh() runs after save.
        }
    }, []);

    const value = useMemo(
        () => ({
            bootstrap,
            site: bootstrap.site,
            theme: bootstrap.theme,
            homeSummary: bootstrap.home_summary,
            publicVariables: bootstrap.public_variables || {},
            applyBootstrapPreview,
        }),
        [bootstrap, applyBootstrapPreview]
    );

    return (
        <SiteSettingsContext.Provider value={value}>
            {children}
        </SiteSettingsContext.Provider>
    );
}

export function useSiteSettings() {
    return useContext(SiteSettingsContext);
}

export function usePublicHomeSummary() {
    const { homeSummary } = useContext(SiteSettingsContext);
    return homeSummary || DEFAULT_SITE_BOOTSTRAP.home_summary;
}

export function useSiteVariable(key, fallback = "") {
    const { publicVariables } = useContext(SiteSettingsContext);
    if (
        publicVariables &&
        Object.prototype.hasOwnProperty.call(publicVariables, key) &&
        publicVariables[key] !== "" &&
        publicVariables[key] !== null &&
        publicVariables[key] !== undefined
    ) {
        return publicVariables[key];
    }
    return fallback;
}
