"use client";

import {
    FiClock,
    FiCopy,
    FiExternalLink,
    FiInfo,
    FiSpeaker,
    FiTag,
    FiTool,
    FiX,
} from "react-icons/fi";
import {
    buildNoticeStyleVars,
    formatDurationSpan,
} from "@/lib/siteNotices";
import noticeStyles from "@/styles/common/SiteNotices.module.css";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

function ChannelIcon({ channel, size = 11 }) {
    if (channel === "offer") return <FiTag size={size} />;
    if (channel === "announcement") return <FiSpeaker size={size} />;
    if (channel === "maintenance") return <FiTool size={size} />;
    return <FiInfo size={size} />;
}

const STATUS_BADGE_MAP = {
    active: { label: "Live Now", className: "pvStatusSuccess" },
    scheduled: { label: "Scheduled", className: "pvStatusInfo" },
    expired: { label: "Expired", className: "pvStatusWarning" },
    inactive: { label: "Disabled", className: "pvStatusError" },
};

/**
 * Interactive live preview matching SiteNoticesHost banners and the
 * full-page maintenance screen directly inside /dashboard/settings/notices.
 */
export default function SiteNoticesLivePreview({
    siteName = "LifeHub",
    supportEmail = "",
    notice,
}) {
    if (!notice) return null;

    const statusMeta = STATUS_BADGE_MAP[notice.status] || STATUS_BADGE_MAP.inactive;
    const styleVars = buildNoticeStyleVars(notice);
    const durationSpan = formatDurationSpan(notice.startAt, notice.endAt);
    const showFullPage =
        notice.channel === "maintenance" && notice.displayMode === "full_page";

    return (
        <div className={settingsStyles.panelCard}>
            <div className={settingsStyles.panelHeader}>
                <div>
                    <h3 className={settingsStyles.panelTitle}>Live Notice Preview</h3>
                    <p className={settingsStyles.sectionHint}>
                        {showFullPage
                            ? "Full-page maintenance view shown to visitors while active."
                            : "Top banner appearance shown on public pages during the active window."}
                    </p>
                </div>
                <span className={`${settingsStyles.pvStatusChip} ${settingsStyles[statusMeta.className]}`}>
                    {statusMeta.label}
                </span>
            </div>

            <div className={settingsStyles.noticePreviewFrame}>
                {showFullPage ? (
                    <div className={settingsStyles.noticeFullPageMock} style={styleVars}>
                        <div className={settingsStyles.noticeFullPageSplit}>
                            <div className={settingsStyles.noticeFullPageLeft}>
                                <span className={settingsStyles.noticeFullPageCode}>503</span>
                                <span className={settingsStyles.noticeFullPageIconFloat}>
                                    <FiTool size={20} />
                                </span>
                            </div>
                            <div className={settingsStyles.noticeFullPageRight}>
                                <span
                                    className={noticeStyles.maintenanceStatusBadge}
                                    style={{
                                        marginBottom: 0,
                                        padding: "2px 8px",
                                        fontSize: "var(--text-2xs)",
                                    }}
                                >
                                    503 MAINTENANCE
                                </span>
                                <div className={noticeStyles.maintenanceBrand} style={{ marginBottom: 0, fontSize: "var(--text-2xs)" }}>
                                    {siteName}
                                </div>
                                <h4
                                    style={{
                                        margin: 0,
                                        fontSize: "var(--text-base)",
                                        fontWeight: 800,
                                        color: "var(--foreground)",
                                        lineHeight: 1.15,
                                    }}
                                >
                                    {notice.title || "Scheduled Maintenance"}
                                </h4>
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: "var(--text-2xs)",
                                        color: "var(--muted-foreground)",
                                        lineHeight: 1.45,
                                    }}
                                >
                                    {notice.message ||
                                        "We are currently performing scheduled maintenance. Please check back shortly."}
                                </p>
                                {notice.showTimer && notice.scheduleLabel && (
                                    <span
                                        className={noticeStyles.maintenanceWindowBox}
                                        style={{ marginBottom: 0, padding: "2px 8px", fontSize: "var(--text-2xs)" }}
                                    >
                                        <FiClock size={10} />
                                        {notice.scheduleLabel}
                                    </span>
                                )}
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                                    <span className={settingsStyles.pvBtnPrimary}>Try Again</span>
                                    {supportEmail && <span className={settingsStyles.pvBtnOutline}>Support</span>}
                                    {notice.allowDashboardAccess && (
                                        <span className={settingsStyles.pvBtnOutline}>Admin Login</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className={noticeStyles.noticeBanner} style={styleVars}>
                            <div className={noticeStyles.noticeBody}>
                                <span className={noticeStyles.noticeBadge}>
                                    <ChannelIcon channel={notice.channel} />
                                    {notice.badge}
                                </span>
                                {notice.title && (
                                    <span className={noticeStyles.noticeTitle}>{notice.title}</span>
                                )}
                                <span className={noticeStyles.noticeMessage}>
                                    {notice.message || `Preview ${notice.badge.toLowerCase()} message text appears here.`}
                                </span>
                                {notice.code && (
                                    <span className={noticeStyles.noticeCodeBtn}>
                                        {notice.code}
                                        <FiCopy size={10} />
                                    </span>
                                )}
                                {notice.showTimer && notice.scheduleLabel && (
                                    <span className={noticeStyles.noticeSchedule}>
                                        <FiClock size={10} />
                                        {notice.scheduleLabel}
                                    </span>
                                )}
                                {notice.ctaLabel && (
                                    <span className={noticeStyles.noticeCta}>
                                        {notice.ctaLabel}
                                        {notice.ctaUrl && !notice.ctaUrl.startsWith("/") ? (
                                            <FiExternalLink size={10} />
                                        ) : null}
                                    </span>
                                )}
                            </div>
                            {notice.dismissible && (
                                <span className={noticeStyles.noticeCloseBtn} aria-hidden="true">
                                    <FiX size={14} />
                                </span>
                            )}
                        </div>

                        <div className={settingsStyles.noticePreviewNavbar}>
                            <strong>{siteName}</strong>
                            <span>Home • Travel Spots • Pincodes • Contact</span>
                        </div>
                        <div className={settingsStyles.noticePreviewBody} aria-hidden="true">
                            <div className={settingsStyles.snackbarWireLine} style={{ width: "48%" }} />
                            <div className={settingsStyles.snackbarWireLine} style={{ width: "82%" }} />
                            <div className={settingsStyles.snackbarWireLine} style={{ width: "68%" }} />
                            <div className={settingsStyles.snackbarWireLine} style={{ width: "74%", marginTop: "8px" }} />
                        </div>
                    </>
                )}
            </div>

            <div className={settingsStyles.snapshotMetaRow}>
                <div className={settingsStyles.telemetryBox}>
                    <div className={settingsStyles.telemetryLabel}>Schedule Window</div>
                    <div className={settingsStyles.telemetryValue} title={notice.scheduleLabel || "Always on when enabled"}>
                        {notice.scheduleLabel || "Always on (no dates)"}
                    </div>
                </div>
                <div className={settingsStyles.telemetryBox}>
                    <div className={settingsStyles.telemetryLabel}>Duration</div>
                    <div className={settingsStyles.telemetryValue}>
                        {durationSpan || "Open-ended"}
                    </div>
                </div>
            </div>
        </div>
    );
}
