"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
    FiClock,
    FiCopy,
    FiExternalLink,
    FiInfo,
    FiLock,
    FiMail,
    FiRefreshCw,
    FiSpeaker,
    FiTag,
    FiTool,
    FiX,
} from "react-icons/fi";
import Button from "@/components/common/buttons/Button";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { useSnackbar } from "@/context/SnackbarContext";
import {
    buildNoticeStyleVars,
    resolveAllSiteNotices,
} from "@/lib/siteNotices";
import styles from "@/styles/common/SiteNotices.module.css";

const DISMISS_STORAGE_KEY = "lifehub_dismissed_notices_v1";

function loadDismissed() {
    try {
        const raw = sessionStorage.getItem(DISMISS_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveDismissed(list) {
    try {
        sessionStorage.setItem(DISMISS_STORAGE_KEY, JSON.stringify(list.slice(-30)));
    } catch {
        // Ignore storage quota / privacy mode failures
    }
}

function NoticeIcon({ channel }) {
    if (channel === "offer") return <FiTag size={11} />;
    if (channel === "announcement") return <FiSpeaker size={11} />;
    if (channel === "maintenance") return <FiTool size={11} />;
    return <FiInfo size={11} />;
}

function NoticeCtaLink({ label, url }) {
    if (!label || !url) return null;
    if (url.startsWith("/")) {
        return (
            <Link href={url} className={styles.noticeCta}>
                {label}
            </Link>
        );
    }
    return (
        <a href={url} target="_blank" rel="noopener noreferrer" className={styles.noticeCta}>
            {label}
            <FiExternalLink size={11} />
        </a>
    );
}

/**
 * Renders active scheduled notices (Important Updates, Offers, Announcements)
 * and Scheduled Maintenance banners / full-page maintenance screen directly
 * from SSR site-bootstrap with zero client API calls.
 */
export default function SiteNoticesHost({ serverNowMs = null, children }) {
    const pathname = usePathname() || "";
    const router = useRouter();
    const { site, publicVariables } = useSiteSettings();
    const { showSnackbar } = useSnackbar();

    // Seed with server timestamp so active maintenance & banners render immediately in SSR HTML
    // with zero flash and zero hydration mismatch; client mount updates to live Date.now().
    const [nowMs, setNowMs] = useState(() => serverNowMs);
    const [dismissed, setDismissed] = useState([]);

    useEffect(() => {
        setNowMs(Date.now());
        setDismissed(loadDismissed());
        const timer = setInterval(() => setNowMs(Date.now()), 30000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        setNowMs(Date.now());
    }, [pathname]);

    const isPreviewOrEmbed =
        pathname.includes("/portfolio-preview") ||
        pathname.includes("/resume-preview") ||
        pathname.startsWith("/portfolio/") ||
        pathname.startsWith("/resume/");
    const isDashboard = pathname.startsWith("/dashboard");
    const isAuth = pathname.startsWith("/auth");

    const notices = useMemo(() => {
        if (nowMs === null) return null;
        return resolveAllSiteNotices(site, publicVariables, nowMs);
    }, [site, publicVariables, nowMs]);

    const isFullPageMaintenanceActive = Boolean(
        notices &&
            !isPreviewOrEmbed &&
            notices.maintenance.status === "active" &&
            notices.maintenance.displayMode === "full_page" &&
            !(notices.maintenance.allowDashboardAccess && (isDashboard || isAuth))
    );

    useEffect(() => {
        if (typeof document === "undefined") return;
        if (isFullPageMaintenanceActive) {
            document.documentElement.setAttribute("data-maintenance-active", "true");
        } else {
            document.documentElement.removeAttribute("data-maintenance-active");
        }
    }, [isFullPageMaintenanceActive]);

    const handleDismiss = (signature) => {
        setDismissed((prev) => {
            const next = prev.includes(signature) ? prev : [...prev, signature];
            saveDismissed(next);
            return next;
        });
    };

    const handleCopyCode = async (code) => {
        try {
            await navigator.clipboard.writeText(code);
            showSnackbar(`Copied promo code: ${code}`, "success");
        } catch {
            showSnackbar(`Promo code: ${code}`, "info");
        }
    };

    if (!notices || isPreviewOrEmbed) {
        return children;
    }

    const { maintenance, announcement, update, offer } = notices;

    // Active full-page 503 maintenance gate (mirrors 404 split-card design)
    if (isFullPageMaintenanceActive) {
        const supportEmail = site?.support_email || site?.contact_email || "";
        return (
            <div className={styles.maintenanceScreen} style={buildNoticeStyleVars(maintenance)}>
                <div className={styles.maintenanceContentWrapper}>
                    {/* Left illustration panel */}
                    <div className={styles.maintenanceIllustrationSection}>
                        <div className={styles.maintenanceIllustration}>
                            <div className={styles.maintenanceIllustrationContent}>
                                <div className={styles.maintenanceCode}>503</div>
                                <div className={styles.maintenanceIconFloat}>
                                    <FiTool size={52} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right content panel */}
                    <div className={styles.maintenanceContentSection}>
                        <div className={styles.maintenanceStatusBadge}>
                            <FiTool size={12} />
                            <span>503 MAINTENANCE</span>
                        </div>

                        <div className={styles.maintenanceBrand}>{site?.name || "LifeHub"}</div>
                        <h1 className={styles.maintenanceTitle}>{maintenance.title}</h1>
                        <p className={styles.maintenanceMessage}>{maintenance.message}</p>

                        {maintenance.showTimer && maintenance.scheduleLabel && (
                            <div className={styles.maintenanceWindowBox}>
                                <FiClock size={14} />
                                <span>{maintenance.scheduleLabel}</span>
                            </div>
                        )}

                        <div className={styles.maintenanceActions}>
                            <Button
                                type="button"
                                variant="primary"
                                size="lg"
                                icon={<FiRefreshCw />}
                                iconPosition="left"
                                onClick={() => window.location.reload()}
                            >
                                Try Again
                            </Button>

                            {supportEmail && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="lg"
                                    icon={<FiMail />}
                                    iconPosition="left"
                                    onClick={() => {
                                        window.location.href = `mailto:${supportEmail}`;
                                    }}
                                >
                                    Contact Support
                                </Button>
                            )}

                            {maintenance.allowDashboardAccess && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="lg"
                                    icon={<FiLock />}
                                    iconPosition="left"
                                    onClick={() => router.push("/auth/login")}
                                >
                                    Admin Login
                                </Button>
                            )}
                        </div>

                        <div className={styles.maintenanceHelpSection}>
                            <p className={styles.maintenanceHelpText}>
                                While we complete maintenance:
                            </p>
                            <ul className={styles.maintenanceSuggestions}>
                                <li>• Please check back in a few minutes</li>
                                <li>• Your account and saved data remain completely safe</li>
                                <li>
                                    •{" "}
                                    {supportEmail ? (
                                        <>
                                            Need urgent help? Email{" "}
                                            <a href={`mailto:${supportEmail}`} className={styles.maintenanceLink}>
                                                {supportEmail}
                                            </a>
                                        </>
                                    ) : (
                                        "Contact support if you believe this is taking longer than expected"
                                    )}
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Never clutter the admin dashboard with public banners
    if (isDashboard) {
        return children;
    }

    const visibleBanners = [];

    if (
        (maintenance.status === "active" && maintenance.displayMode === "banner") ||
        (maintenance.status === "scheduled" && maintenance.showBeforeStart)
    ) {
        if (!maintenance.dismissible || !dismissed.includes(maintenance.signature)) {
            visibleBanners.push(maintenance);
        }
    }

    for (const item of [update, offer, announcement]) {
        if (item.status !== "active") continue;
        if (!item.message && !item.title) continue;
        if (item.dismissible && dismissed.includes(item.signature)) continue;
        visibleBanners.push(item);
    }

    return (
        <>
            {visibleBanners.length > 0 && (
                <div className={styles.noticeStack} role="region" aria-label="Site notices">
                    {visibleBanners.map((item) => (
                        <div
                            key={item.channel}
                            className={styles.noticeBanner}
                            style={buildNoticeStyleVars(item)}
                        >
                            <div className={styles.noticeBody}>
                                <span className={styles.noticeBadge}>
                                    <NoticeIcon channel={item.channel} />
                                    {item.badge}
                                </span>
                                {item.title && <span className={styles.noticeTitle}>{item.title}</span>}
                                {item.message && (
                                    <span className={styles.noticeMessage}>{item.message}</span>
                                )}
                                {item.code && (
                                    <button
                                        type="button"
                                        className={styles.noticeCodeBtn}
                                        onClick={() => handleCopyCode(item.code)}
                                        title="Click to copy code"
                                    >
                                        <span>{item.code}</span>
                                        <FiCopy size={11} />
                                    </button>
                                )}
                                {item.showTimer && item.scheduleLabel && (
                                    <span className={styles.noticeSchedule}>
                                        <FiClock size={11} />
                                        {item.scheduleLabel}
                                    </span>
                                )}
                                <NoticeCtaLink label={item.ctaLabel} url={item.ctaUrl} />
                            </div>

                            {item.dismissible && (
                                <button
                                    type="button"
                                    className={styles.noticeCloseBtn}
                                    aria-label={`Dismiss ${item.badge}`}
                                    onClick={() => handleDismiss(item.signature)}
                                >
                                    <FiX size={15} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
            <div data-site-content="true" style={{ display: "contents" }}>
                {children}
            </div>
        </>
    );
}
