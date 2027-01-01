"use client";

import Link from "next/link";
import { FiArrowLeft, FiRefreshCw, FiSliders } from "react-icons/fi";
import Button from "@/components/common/buttons/Button";
import { formatDateTime } from "@/utils/date.utils";
import { ROUTES } from "@/routes/routes.constants";
import listingStyles from "@/styles/common/CommonListing.module.css";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

/**
 * Shared header + SSR cache sync status strip for every public-facing
 * Settings module page (Branding, SEO, Footer/Social, Contact, Public Variables).
 */
export default function SettingsSectionShell({
    icon: Icon,
    title,
    subtitle,
    configData,
    isRefreshing = false,
    onRefreshCache,
    lastWebhookStatus = null,
    children,
}) {
    const cachedStats = configData?.public_home_summary_stats || {};

    return (
        <div className={listingStyles.pageContainer}>
            <div className={listingStyles.pageHeader}>
                <div className={listingStyles.pageTitleWrapper}>
                    {Icon && <Icon className={listingStyles.pageIcon} />}
                    <div>
                        <h1 className={listingStyles.pageTitle}>{title}</h1>
                        <p className={settingsStyles.sectionHint}>{subtitle}</p>
                    </div>
                </div>
                <div className={settingsStyles.headerActions}>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.HOME}>
                        <Button variant="outline" icon={<FiArrowLeft />}>
                            All Settings
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.VARIABLES}>
                        <Button variant="outline" icon={<FiSliders />}>
                            Public Variables
                        </Button>
                    </Link>
                    {onRefreshCache && (
                        <Button
                            variant="outline"
                            icon={<FiRefreshCw />}
                            onClick={onRefreshCache}
                            isLoading={isRefreshing}
                            loadingText="Syncing..."
                        >
                            Revalidate Cache
                        </Button>
                    )}
                </div>
            </div>

            {configData && (
                <div className={settingsStyles.panelCard} style={{ marginBottom: "var(--spacing-6)" }}>
                    <div className={settingsStyles.snapshotMetaRow}>
                        <div className={settingsStyles.telemetryBox}>
                            <div className={settingsStyles.telemetryLabel}>Last Snapshot Sync</div>
                            <div className={settingsStyles.telemetryValue}>
                                {configData.public_snapshot_updated_at
                                    ? formatDateTime(configData.public_snapshot_updated_at)
                                    : "Not synced yet"}
                            </div>
                        </div>
                        <div className={settingsStyles.telemetryBox}>
                            <div className={settingsStyles.telemetryLabel}>Cached Spots</div>
                            <div className={settingsStyles.telemetryValue}>
                                {Number(cachedStats.total_spots ?? 0).toLocaleString("en-IN")}
                            </div>
                        </div>
                        <div className={settingsStyles.telemetryBox}>
                            <div className={settingsStyles.telemetryLabel}>Public Variables</div>
                            <div className={settingsStyles.telemetryValue}>
                                {configData.public_variables_count ?? 0}
                            </div>
                        </div>
                        <div className={settingsStyles.telemetryBox}>
                            <div className={settingsStyles.telemetryLabel}>Last Updated By</div>
                            <div className={settingsStyles.telemetryValue}>
                                {configData.updated_by_email || "System"}
                            </div>
                        </div>
                    </div>

                    {lastWebhookStatus && (
                        <div
                            className={`${settingsStyles.statusCallout} ${
                                lastWebhookStatus.ok
                                    ? settingsStyles.statusCalloutSuccess
                                    : settingsStyles.statusCalloutWarning
                            }`}
                        >
                            <strong>Frontend Cache Revalidation:</strong>{" "}
                            <span>{lastWebhookStatus.message}</span>
                        </div>
                    )}
                </div>
            )}

            {children}
        </div>
    );
}
