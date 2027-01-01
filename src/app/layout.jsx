import "./globals.css";

import ClientProviders from "@/components/Application/ClientProviders";
import { getSiteBootstrap } from "@/lib/siteBootstrap.server";
import {
    getAllFontVariableClasses,
} from "@/lib/siteFonts";
import {
    buildThemeStyleTagContent,
    DEFAULT_FAVICON_PATH,
    inferIconMimeType,
    normalizeHexColor,
} from "@/lib/siteTheme";
import { buildMaintenanceGuardScript } from "@/lib/siteNotices";

export async function generateViewport() {
    const bootstrap = await getSiteBootstrap();
    const vars = bootstrap?.public_variables || {};
    const explicitThemeColor = normalizeHexColor(vars.theme_color || "", "");
    if (explicitThemeColor) {
        return { themeColor: explicitThemeColor };
    }
    const lightPrimary = normalizeHexColor(bootstrap?.theme?.light?.primary, "#667eea");
    const darkPrimary = normalizeHexColor(bootstrap?.theme?.dark?.primary, "#7f9cf5");
    return {
        themeColor: [
            { media: "(prefers-color-scheme: light)", color: lightPrimary },
            { media: "(prefers-color-scheme: dark)", color: darkPrimary },
        ],
    };
}

export async function generateMetadata() {
    const bootstrap = await getSiteBootstrap();
    const site = bootstrap?.site || {};
    const vars = bootstrap?.public_variables || {};

    const siteName = site.name || "LifeHub";
    const metaTitle = vars.meta_title || siteName;
    const titleTemplate = vars.meta_title_template || `%s | ${siteName}`;
    const metaDescription =
        vars.meta_description ||
        site.tagline ||
        "Unified platform for travel discovery, locations, and personal portfolios.";
    const keywords = typeof vars.meta_keywords === "string"
        ? vars.meta_keywords
              .split(",")
              .map((k) => k.trim())
              .filter(Boolean)
        : [];
    const canonicalBase = (vars.canonical_base_url || "").trim().replace(/\/+$/, "");
    const ogImageUrl = (vars.og_image_url || "").trim();
    const faviconUrl = (site.favicon_url || "").trim();
    const robotsIndex = vars.robots_index !== false;
    const robotsFollow = vars.robots_follow !== false;

    const metadata = {
        title: {
            default: metaTitle,
            template: titleTemplate,
        },
        description: metaDescription,
        robots: {
            index: robotsIndex,
            follow: robotsFollow,
        },
        openGraph: {
            title: vars.og_title || metaTitle,
            description: vars.og_description || metaDescription,
            type: ["website", "article", "profile"].includes(vars.og_type)
                ? vars.og_type
                : "website",
            locale: vars.og_locale || "en_IN",
            siteName: vars.og_site_name || siteName,
        },
        twitter: {
            card: vars.twitter_card === "summary" ? "summary" : "summary_large_image",
            title: vars.og_title || metaTitle,
            description: vars.og_description || metaDescription,
        },
    };

    if (keywords.length > 0) {
        metadata.keywords = keywords;
    }

    if (vars.meta_author) {
        metadata.authors = [{ name: vars.meta_author }];
    }

    if (canonicalBase) {
        try {
            metadata.metadataBase = new URL(canonicalBase);
            metadata.alternates = { canonical: canonicalBase };
            metadata.openGraph.url = canonicalBase;
        } catch {
            // Skip malformed canonical URL safely
        }
    }

    if (ogImageUrl) {
        metadata.openGraph.images = [{ url: ogImageUrl }];
        metadata.twitter.images = [ogImageUrl];
    }

    if (vars.twitter_site) {
        metadata.twitter.site = vars.twitter_site;
    }

    if (vars.twitter_creator) {
        metadata.twitter.creator = vars.twitter_creator;
    }

    if (vars.google_site_verification) {
        metadata.verification = {
            google: vars.google_site_verification,
        };
    }

    const resolvedFaviconUrl = faviconUrl || DEFAULT_FAVICON_PATH;
    const faviconType = inferIconMimeType(resolvedFaviconUrl);
    const iconEntry = faviconType
        ? { url: resolvedFaviconUrl, type: faviconType }
        : { url: resolvedFaviconUrl };
    metadata.icons = {
        icon: [iconEntry],
        shortcut: [iconEntry],
        apple: [{ url: resolvedFaviconUrl }],
    };

    return metadata;
}

export default async function RootLayout({ children }) {
    const bootstrap = await getSiteBootstrap();
    const serverNowMs = Date.now();
    const themeCss = buildThemeStyleTagContent(bootstrap.theme);
    const maintenanceGuardScript = buildMaintenanceGuardScript(
        bootstrap.site,
        bootstrap.public_variables
    );
    const fontClasses = getAllFontVariableClasses();

    return (
        <html lang="en" className={fontClasses} suppressHydrationWarning>
            <head>
                <style
                    id="site-theme-overrides"
                    dangerouslySetInnerHTML={{ __html: themeCss }}
                />
                {maintenanceGuardScript ? (
                    <script
                        id="site-maintenance-guard"
                        dangerouslySetInnerHTML={{ __html: maintenanceGuardScript }}
                    />
                ) : null}
            </head>
            <body className="antialiased">
                <ClientProviders bootstrap={bootstrap} serverNowMs={serverNowMs}>
                    {children}
                </ClientProviders>
            </body>
        </html>
    );
}
