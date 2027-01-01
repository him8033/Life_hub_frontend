"use client";

import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    FiCalendar,
    FiClock,
    FiInfo,
    FiSave,
    FiSpeaker,
    FiTag,
    FiTool,
} from "react-icons/fi";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import FormSelect from "@/components/common/forms/FormSelect";
import FormTextarea from "@/components/common/forms/FormTextarea";
import FormCheckbox from "@/components/common/forms/FormCheckbox";
import FormColorInput from "@/components/common/forms/FormColorInput";
import {
    SettingsSectionShell,
    SiteNoticesLivePreview,
} from "@/components/dashboard/settings";
import { useProjectVariablesSection } from "@/components/dashboard/settings/useProjectVariablesSection";
import { useConfirm } from "@/context/ConfirmContext";
import { useSnackbar } from "@/context/SnackbarContext";
import { extractErrorMessage } from "@/utils/errorHandler";
import { DEFAULT_SITE_BOOTSTRAP } from "@/lib/defaultSiteBootstrap";
import {
    formatDurationSpan,
    formatScheduleWindow,
    isoToLocalInput,
    localInputToIso,
    MAINTENANCE_DISPLAY_OPTIONS,
    resolveAllSiteNotices,
} from "@/lib/siteNotices";
import { siteNoticesSettingsSchema } from "@/lib/validations/dashboard/settings/settingsValidation";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

const DEF_VARS = DEFAULT_SITE_BOOTSTRAP.public_variables;

const CHANNEL_TABS = [
    { key: "update", label: "Important Updates", icon: FiInfo },
    { key: "offer", label: "Offers", icon: FiTag },
    { key: "announcement", label: "Announcements", icon: FiSpeaker },
    { key: "maintenance", label: "Maintenance", icon: FiTool },
];

const STATUS_DOT_LABEL = {
    active: { label: "Active", cls: "pvStatusSuccess" },
    scheduled: { label: "Scheduled", cls: "pvStatusInfo" },
    expired: { label: "Expired", cls: "pvStatusWarning" },
    inactive: { label: "Off", cls: "pvStatusError" },
};

const CHANNEL_COLOR_DEFAULTS = {
    update: { bg: "#e0f2fe", fg: "#0f172a" },
    offer: { bg: "#dcfce7", fg: "#0f172a" },
    announcement: { bg: "#eef2ff", fg: "#0f172a" },
    maintenance: { bg: "#fef3c7", fg: "#0f172a" },
};

function toLocalFutureInput(hoursFromNow) {
    const d = new Date(Date.now() + hoursFromNow * 3600 * 1000);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
        d.getHours()
    )}:${pad(d.getMinutes())}`;
}

export default function NoticesSettingsPage() {
    const confirm = useConfirm();
    const { showSnackbar } = useSnackbar();
    const [activeTab, setActiveTab] = useState("update");

    const {
        configData,
        serverVars,
        pvError,
        pvLoading,
        refetchPv,
        isSaving,
        isRefreshingCache,
        lastWebhookStatus,
        saveSection,
        handleRefreshPublicCache,
    } = useProjectVariablesSection();

    const methods = useForm({
        resolver: zodResolver(siteNoticesSettingsSchema),
        mode: "onChange",
        reValidateMode: "onChange",
        defaultValues: {
            update_enabled: false,
            update_badge: DEF_VARS.update_badge,
            update_title: "",
            update_message: "",
            update_cta_label: "",
            update_cta_url: "",
            update_start_at: "",
            update_end_at: "",
            update_dismissible: true,
            update_show_timer: true,
            update_bg_color: "",
            update_text_color: "",
            offer_enabled: false,
            offer_badge: DEF_VARS.offer_badge,
            offer_title: "",
            offer_message: "",
            offer_code: "",
            offer_cta_label: "",
            offer_cta_url: "",
            offer_start_at: "",
            offer_end_at: "",
            offer_dismissible: true,
            offer_show_timer: true,
            offer_bg_color: "",
            offer_text_color: "",
            announcement_enabled: false,
            announcement_badge: DEF_VARS.announcement_badge,
            announcement_title: "",
            announcement_message: "",
            announcement_cta_label: "",
            announcement_cta_url: "",
            announcement_start_at: "",
            announcement_end_at: "",
            announcement_dismissible: true,
            announcement_show_timer: true,
            announcement_bg_color: "",
            announcement_text_color: "",
            maintenance_mode: false,
            maintenance_title: DEF_VARS.maintenance_title,
            maintenance_message: DEFAULT_SITE_BOOTSTRAP.site.maintenance_message,
            maintenance_display_mode: DEF_VARS.maintenance_display_mode,
            maintenance_start_at: "",
            maintenance_end_at: "",
            maintenance_show_before_start: false,
            maintenance_show_timer: true,
            maintenance_allow_dashboard_access: true,
            maintenance_bg_color: "",
            maintenance_text_color: "",
        },
    });

    useEffect(() => {
        if (!configData) return;
        const v = (key, fallback = "") =>
            serverVars[key] !== undefined && serverVars[key] !== null ? serverVars[key] : fallback;
        methods.reset({
            update_enabled: Boolean(v("update_enabled", false)),
            update_badge: v("update_badge", DEF_VARS.update_badge),
            update_title: v("update_title", ""),
            update_message: v("update_message", ""),
            update_cta_label: v("update_cta_label", ""),
            update_cta_url: v("update_cta_url", ""),
            update_start_at: isoToLocalInput(v("update_start_at", "")),
            update_end_at: isoToLocalInput(v("update_end_at", "")),
            update_dismissible: v("update_dismissible", true) !== false,
            update_show_timer: v("update_show_timer", true) !== false,
            update_bg_color: v("update_bg_color", ""),
            update_text_color: v("update_text_color", ""),
            offer_enabled: Boolean(v("offer_enabled", false)),
            offer_badge: v("offer_badge", DEF_VARS.offer_badge),
            offer_title: v("offer_title", ""),
            offer_message: v("offer_message", ""),
            offer_code: v("offer_code", ""),
            offer_cta_label: v("offer_cta_label", ""),
            offer_cta_url: v("offer_cta_url", ""),
            offer_start_at: isoToLocalInput(v("offer_start_at", "")),
            offer_end_at: isoToLocalInput(v("offer_end_at", "")),
            offer_dismissible: v("offer_dismissible", true) !== false,
            offer_show_timer: v("offer_show_timer", true) !== false,
            offer_bg_color: v("offer_bg_color", ""),
            offer_text_color: v("offer_text_color", ""),
            announcement_enabled: Boolean(v("announcement_enabled", false)),
            announcement_badge: v("announcement_badge", DEF_VARS.announcement_badge),
            announcement_title: v("announcement_title", ""),
            announcement_message: v("announcement_message", ""),
            announcement_cta_label: v("announcement_cta_label", ""),
            announcement_cta_url: v("announcement_cta_url", ""),
            announcement_start_at: isoToLocalInput(v("announcement_start_at", "")),
            announcement_end_at: isoToLocalInput(v("announcement_end_at", "")),
            announcement_dismissible: v("announcement_dismissible", true) !== false,
            announcement_show_timer: v("announcement_show_timer", true) !== false,
            announcement_bg_color: v("announcement_bg_color", ""),
            announcement_text_color: v("announcement_text_color", ""),
            maintenance_mode: Boolean(configData.maintenance_mode),
            maintenance_title: v("maintenance_title", DEF_VARS.maintenance_title),
            maintenance_message:
                configData.maintenance_message || DEFAULT_SITE_BOOTSTRAP.site.maintenance_message,
            maintenance_display_mode:
                v("maintenance_display_mode", "banner") === "full_page" ? "full_page" : "banner",
            maintenance_start_at: isoToLocalInput(v("maintenance_start_at", "")),
            maintenance_end_at: isoToLocalInput(v("maintenance_end_at", "")),
            maintenance_show_before_start: Boolean(v("maintenance_show_before_start", false)),
            maintenance_show_timer: v("maintenance_show_timer", true) !== false,
            maintenance_allow_dashboard_access:
                v("maintenance_allow_dashboard_access", true) !== false,
            maintenance_bg_color: v("maintenance_bg_color", ""),
            maintenance_text_color: v("maintenance_text_color", ""),
        });
    }, [configData, serverVars, methods]);

    const watched = methods.watch();
    const draftNotices = useMemo(() => {
        const draftSite = {
            maintenance_mode: Boolean(watched.maintenance_mode),
            maintenance_message: watched.maintenance_message || "",
        };
        const draftVars = {
            ...watched,
            update_start_at: localInputToIso(watched.update_start_at),
            update_end_at: localInputToIso(watched.update_end_at),
            offer_start_at: localInputToIso(watched.offer_start_at),
            offer_end_at: localInputToIso(watched.offer_end_at),
            announcement_start_at: localInputToIso(watched.announcement_start_at),
            announcement_end_at: localInputToIso(watched.announcement_end_at),
            maintenance_start_at: localInputToIso(watched.maintenance_start_at),
            maintenance_end_at: localInputToIso(watched.maintenance_end_at),
        };
        return resolveAllSiteNotices(draftSite, draftVars);
    }, [watched]);

    const applyPresetWindow = (prefix, hoursDuration) => {
        const startLocal = toLocalFutureInput(0);
        const endLocal = toLocalFutureInput(hoursDuration);
        methods.setValue(`${prefix}_start_at`, startLocal, { shouldValidate: true, shouldDirty: true });
        methods.setValue(`${prefix}_end_at`, endLocal, { shouldValidate: true, shouldDirty: true });
    };

    const clearWindow = (prefix) => {
        methods.setValue(`${prefix}_start_at`, "", { shouldValidate: true, shouldDirty: true });
        methods.setValue(`${prefix}_end_at`, "", { shouldValidate: true, shouldDirty: true });
    };

    const clearColors = (prefix) => {
        methods.setValue(`${prefix}_bg_color`, "", { shouldValidate: true, shouldDirty: true });
        methods.setValue(`${prefix}_text_color`, "", { shouldValidate: true, shouldDirty: true });
        showSnackbar("Color overrides cleared — theme defaults will apply after saving.", "info", 3500);
    };

    const handleDisplayModeChange = async (nextMode) => {
        if (nextMode !== "full_page") return;
        const keepUnlocked = methods.getValues("maintenance_allow_dashboard_access") !== false;
        const ok = await confirm({
            title: "Enable Full-Page Maintenance Screen?",
            message: keepUnlocked
                ? "While maintenance is active, all public pages will be replaced by the full-page 503 Maintenance screen. /dashboard and /auth will remain unlocked so you can disable maintenance anytime."
                : "Dashboard & Login access is currently DISABLED. Switching to Full-Page Maintenance will lock everyone (including admins) out of /dashboard and /auth/login while active. Recovery will require waiting for End Date & Time or updating the DB/API directly.",
            confirmText: keepUnlocked ? "Use Full-Page Mode" : "Yes, Proceed Anyway",
            type: keepUnlocked ? "warning" : "danger",
        });
        if (!ok) {
            methods.setValue("maintenance_display_mode", "banner", {
                shouldValidate: true,
                shouldDirty: true,
            });
        }
    };

    const handleDashboardAccessChange = async (checked) => {
        if (checked) return;
        const ok = await confirm({
            title: "Lock Dashboard & Login Access?",
            message:
                "Disabling this option means nobody — including admins — can open /dashboard or /auth/login while Full-Page Maintenance is active. You will only be able to turn it off after the scheduled End Date & Time passes, or via the backend API/database. Keep this enabled unless you specifically need a full lockout.",
            confirmText: "Yes, Lock Dashboard",
            type: "danger",
        });
        if (!ok) {
            methods.setValue("maintenance_allow_dashboard_access", true, {
                shouldValidate: true,
                shouldDirty: true,
            });
        }
    };

    const onSubmit = async (formData) => {
        if (
            formData.maintenance_mode &&
            formData.maintenance_display_mode === "full_page" &&
            !formData.maintenance_allow_dashboard_access
        ) {
            const ok = await confirm({
                title: "Confirm Full Site & Admin Lockout",
                message:
                    "You are about to activate Full-Page Maintenance WITH /dashboard and /auth access turned OFF. Admins will NOT be able to open the dashboard to disable maintenance from the browser while the window is active. Continue?",
                confirmText: "Confirm & Save",
                type: "danger",
            });
            if (!ok) return;
        }

        const payload = {
            maintenance_mode: Boolean(formData.maintenance_mode),
            maintenance_message: formData.maintenance_message || "",
            variables: {
                update_enabled: Boolean(formData.update_enabled),
                update_badge: (formData.update_badge || "").trim(),
                update_title: (formData.update_title || "").trim(),
                update_message: (formData.update_message || "").trim(),
                update_cta_label: (formData.update_cta_label || "").trim(),
                update_cta_url: (formData.update_cta_url || "").trim(),
                update_start_at: localInputToIso(formData.update_start_at),
                update_end_at: localInputToIso(formData.update_end_at),
                update_dismissible: Boolean(formData.update_dismissible),
                update_show_timer: Boolean(formData.update_show_timer),
                update_bg_color: (formData.update_bg_color || "").trim(),
                update_text_color: (formData.update_text_color || "").trim(),
                offer_enabled: Boolean(formData.offer_enabled),
                offer_badge: (formData.offer_badge || "").trim(),
                offer_title: (formData.offer_title || "").trim(),
                offer_message: (formData.offer_message || "").trim(),
                offer_code: (formData.offer_code || "").trim(),
                offer_cta_label: (formData.offer_cta_label || "").trim(),
                offer_cta_url: (formData.offer_cta_url || "").trim(),
                offer_start_at: localInputToIso(formData.offer_start_at),
                offer_end_at: localInputToIso(formData.offer_end_at),
                offer_dismissible: Boolean(formData.offer_dismissible),
                offer_show_timer: Boolean(formData.offer_show_timer),
                offer_bg_color: (formData.offer_bg_color || "").trim(),
                offer_text_color: (formData.offer_text_color || "").trim(),
                announcement_enabled: Boolean(formData.announcement_enabled),
                announcement_badge: (formData.announcement_badge || "").trim(),
                announcement_title: (formData.announcement_title || "").trim(),
                announcement_message: (formData.announcement_message || "").trim(),
                announcement_cta_label: (formData.announcement_cta_label || "").trim(),
                announcement_cta_url: (formData.announcement_cta_url || "").trim(),
                announcement_start_at: localInputToIso(formData.announcement_start_at),
                announcement_end_at: localInputToIso(formData.announcement_end_at),
                announcement_dismissible: Boolean(formData.announcement_dismissible),
                announcement_show_timer: Boolean(formData.announcement_show_timer),
                announcement_bg_color: (formData.announcement_bg_color || "").trim(),
                announcement_text_color: (formData.announcement_text_color || "").trim(),
                maintenance_title: (formData.maintenance_title || "").trim(),
                maintenance_display_mode: formData.maintenance_display_mode,
                maintenance_start_at: localInputToIso(formData.maintenance_start_at),
                maintenance_end_at: localInputToIso(formData.maintenance_end_at),
                maintenance_show_before_start: Boolean(formData.maintenance_show_before_start),
                maintenance_show_timer: Boolean(formData.maintenance_show_timer),
                maintenance_allow_dashboard_access: Boolean(
                    formData.maintenance_allow_dashboard_access
                ),
                maintenance_bg_color: (formData.maintenance_bg_color || "").trim(),
                maintenance_text_color: (formData.maintenance_text_color || "").trim(),
            },
        };
        await saveSection(
            payload,
            "Updates, offers, announcements & maintenance settings saved and synced."
        );
    };

    if (pvLoading && !configData) {
        return <Loader text="Loading notices & maintenance settings..." />;
    }

    if (pvError && !configData) {
        return (
            <ErrorState
                message={extractErrorMessage(pvError, "Unable to fetch notices & maintenance settings.")}
                errorType="error"
                onRetry={() => refetchPv()}
                retryMsg="Refresh"
            />
        );
    }

    const activeNotice = draftNotices[activeTab];
    const renderScheduleBlock = (prefix) => {
        const startIso = localInputToIso(watched[`${prefix}_start_at`]);
        const endIso = localInputToIso(watched[`${prefix}_end_at`]);
        const windowText = formatScheduleWindow(startIso, endIso);
        const span = formatDurationSpan(startIso, endIso);

        return (
            <div className={settingsStyles.sectionBox}>
                <h3 className={settingsStyles.sectionSubTitle}>
                    <FiCalendar size={14} /> Schedule Time Duration (Optional)
                </h3>
                <div className={settingsStyles.formGridTwo}>
                    <FormInput
                        name={`${prefix}_start_at`}
                        label="Start Date & Time"
                        type="datetime-local"
                        description="Local time (saved as UTC ISO-8601). Blank = immediately."
                    />
                    <FormInput
                        name={`${prefix}_end_at`}
                        label="End Date & Time"
                        type="datetime-local"
                        description="Automatically hides after this timestamp. Blank = no expiry."
                    />
                </div>
                <div className={settingsStyles.schedulePresetsRow}>
                    <Button type="button" variant="outline" size="sm" onClick={() => applyPresetWindow(prefix, 1)}>
                        Next 1 Hour
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => applyPresetWindow(prefix, 24)}>
                        Next 24 Hours
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => applyPresetWindow(prefix, 24 * 7)}>
                        Next 7 Days
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => clearWindow(prefix)}>
                        Clear Dates
                    </Button>
                </div>
                <div className={settingsStyles.scheduleSummaryBar}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <FiClock size={13} />
                        <strong>{windowText || "No time window set (runs whenever enabled)"}</strong>
                    </span>
                    {span && <span className={settingsStyles.monoText}>Duration: {span}</span>}
                </div>
            </div>
        );
    };

    const renderColorsBlock = (prefix) => (
        <div className={settingsStyles.sectionBox}>
            <div className={settingsStyles.panelHeader} style={{ paddingBottom: "var(--spacing-2)" }}>
                <h3 className={settingsStyles.sectionSubTitle}>Color Overrides (Optional)</h3>
                <Button type="button" variant="outline" size="sm" onClick={() => clearColors(prefix)}>
                    Use Theme Colors
                </Button>
            </div>
            <div className={settingsStyles.formGridTwo}>
                <FormColorInput
                    name={`${prefix}_bg_color`}
                    label="Background Color"
                    placeholder="Theme default"
                    fallbackColor={CHANNEL_COLOR_DEFAULTS[prefix].bg}
                    description="Leave blank to inherit theme surface"
                />
                <FormColorInput
                    name={`${prefix}_text_color`}
                    label="Text Color"
                    placeholder="Theme default"
                    fallbackColor={CHANNEL_COLOR_DEFAULTS[prefix].fg}
                    description="Leave blank to inherit var(--foreground)"
                />
            </div>
        </div>
    );

    const renderStandardPanel = (prefix, title, messagePlaceholder, includeOfferCode = false) => (
        <div className={settingsStyles.panelCard}>
            <div className={settingsStyles.panelHeader}>
                <h2 className={settingsStyles.panelTitle}>{title}</h2>
                <FormCheckbox name={`${prefix}_enabled`} label="Enabled" />
            </div>

            <div className={settingsStyles.formGridTwo}>
                <FormInput name={`${prefix}_badge`} label="Badge Label" placeholder={DEF_VARS[`${prefix}_badge`]} />
                <FormInput name={`${prefix}_title`} label="Headline (Optional)" placeholder="Short bold headline" />
            </div>

            <FormTextarea
                name={`${prefix}_message`}
                label="Message"
                rows={3}
                placeholder={messagePlaceholder}
            />

            {includeOfferCode && (
                <FormInput
                    name="offer_code"
                    label="Promo / Coupon Code (Optional)"
                    placeholder="e.g. NEWYEAR27"
                    description="Visitors can click the code badge to copy it"
                />
            )}

            <div className={settingsStyles.formGridTwo}>
                <FormInput name={`${prefix}_cta_label`} label="Action Button Label (Optional)" placeholder="e.g. Explore Now" />
                <FormInput name={`${prefix}_cta_url`} label="Action Button Link (Optional)" placeholder="/travelspots or https://..." />
            </div>

            <div className={settingsStyles.toggleCheckGrid}>
                <FormCheckbox
                    name={`${prefix}_dismissible`}
                    label="Allow visitors to dismiss this banner for the current session"
                />
                <FormCheckbox
                    name={`${prefix}_show_timer`}
                    label="Show schedule time / timer pill on banner"
                />
            </div>

            {renderScheduleBlock(prefix)}
            {renderColorsBlock(prefix)}
        </div>
    );

    return (
        <SettingsSectionShell
            icon={FiCalendar}
            title="Updates, Offers, Announcements & Maintenance"
            subtitle="Schedule time-bound banners and maintenance windows (e.g. 2 Jan 2027, 5:10 AM to 3 Jan 2027, 11:59 PM) with automatic activation & expiry."
            configData={configData}
            isRefreshing={isRefreshingCache}
            onRefreshCache={handleRefreshPublicCache}
            lastWebhookStatus={lastWebhookStatus}
        >
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
                    <div className={settingsStyles.tabBar} role="tablist" aria-label="Notice channels">
                        {CHANNEL_TABS.map((tab) => {
                            const Icon = tab.icon;
                            const st = draftNotices[tab.key]?.status || "inactive";
                            const stMeta = STATUS_DOT_LABEL[st] || STATUS_DOT_LABEL.inactive;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`${settingsStyles.tabBtn} ${
                                        activeTab === tab.key ? settingsStyles.tabBtnActive : ""
                                    }`}
                                >
                                    <Icon size={14} />
                                    <span>{tab.label}</span>
                                    <span className={`${settingsStyles.pvStatusChip} ${settingsStyles[stMeta.cls]}`}>
                                        {stMeta.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className={settingsStyles.previewTwoColLayout}>
                        <div className="space-y-4">
                            <div className={activeTab !== "update" ? settingsStyles.tabPanelHidden : ""}>
                                {renderStandardPanel(
                                    "update",
                                    "Important Updates",
                                    "e.g. Faster pincode search and interactive maps are now live!"
                                )}
                            </div>

                            <div className={activeTab !== "offer" ? settingsStyles.tabPanelHidden : ""}>
                                {renderStandardPanel(
                                    "offer",
                                    "Offers & Promotions",
                                    "e.g. New Year special — unlock featured resume templates free!",
                                    true
                                )}
                            </div>

                            <div className={activeTab !== "announcement" ? settingsStyles.tabPanelHidden : ""}>
                                {renderStandardPanel(
                                    "announcement",
                                    "Announcements",
                                    "e.g. We added 250 new verified heritage travel spots across India!"
                                )}
                            </div>

                            <div className={activeTab !== "maintenance" ? settingsStyles.tabPanelHidden : ""}>
                                <div className={settingsStyles.panelCard}>
                                    <div className={settingsStyles.panelHeader}>
                                        <h2 className={settingsStyles.panelTitle}>Scheduled Maintenance</h2>
                                        <FormCheckbox name="maintenance_mode" label="Enabled" />
                                    </div>

                                    <div className={settingsStyles.formGridTwo}>
                                        <FormInput
                                            name="maintenance_title"
                                            label="Maintenance Headline"
                                            placeholder="Scheduled Maintenance"
                                        />
                                        <FormSelect
                                            name="maintenance_display_mode"
                                            label="Display Mode"
                                            options={MAINTENANCE_DISPLAY_OPTIONS}
                                            emptyOption={false}
                                            required
                                            onChange={handleDisplayModeChange}
                                        />
                                    </div>

                                    {watched.maintenance_display_mode === "full_page" && (
                                        <div
                                            className={`${settingsStyles.statusCallout} ${
                                                watched.maintenance_allow_dashboard_access !== false
                                                    ? settingsStyles.statusCalloutWarning
                                                    : settingsStyles.statusCalloutDanger
                                            }`}
                                        >
                                            {watched.maintenance_allow_dashboard_access !== false ? (
                                                <span>
                                                    <strong>Full-Page 503 Mode Selected:</strong> Public pages will show the 503 maintenance screen when active, while <code>/dashboard</code> and <code>/auth</code> remain unlocked so you can turn maintenance off anytime.
                                                </span>
                                            ) : (
                                                <span>
                                                    <strong>Admin Lockout Warning:</strong> Both <code>/dashboard</code> and <code>/auth/login</code> will be blocked while maintenance is active. You will need the scheduled end time to pass or API/database access to disable it.
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    <FormTextarea
                                        name="maintenance_message"
                                        label="Maintenance Notice Message"
                                        rows={3}
                                        placeholder="We are currently performing scheduled maintenance. Please check back shortly."
                                    />

                                    <div className={settingsStyles.toggleCheckGrid}>
                                        <FormCheckbox
                                            name="maintenance_show_timer"
                                            label="Show schedule time / timer pill on banner & maintenance page"
                                        />
                                        <FormCheckbox
                                            name="maintenance_allow_dashboard_access"
                                            label="Keep /dashboard & /auth unlocked (Recommended — disable maintenance anytime)"
                                            onChange={handleDashboardAccessChange}
                                        />
                                    </div>

                                    <div className={settingsStyles.sectionBox}>
                                        <FormCheckbox
                                            name="maintenance_show_before_start"
                                            label="Warn visitors before maintenance starts (Upcoming Maintenance banner)"
                                        />
                                        <p className={settingsStyles.sectionHint}>
                                            Example: If maintenance is scheduled for <strong>2 Jan, 5:10 AM – 3 Jan, 11:59 PM</strong> and today is <strong>1 Jan</strong>, enabling this shows a dismissible <em>&ldquo;Upcoming Maintenance&rdquo;</em> top warning banner before 2 Jan arrives. When OFF, visitors see nothing until 2 Jan, 5:10 AM.
                                        </p>
                                    </div>

                                    {renderScheduleBlock("maintenance")}
                                    {renderColorsBlock("maintenance")}
                                </div>
                            </div>

                            <div className={settingsStyles.panelCard}>
                                <div className={settingsStyles.cardFooterRow} style={{ marginTop: 0, paddingTop: 0, borderTop: "none" }}>
                                    <span className={settingsStyles.sectionHint}>
                                        Saves all 4 channels (Updates, Offers, Announcements &amp; Maintenance) and syncs SSR cache in one request.
                                    </span>
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        icon={<FiSave />}
                                        isLoading={isSaving}
                                        loadingText="Saving..."
                                    >
                                        Save All Notices &amp; Maintenance
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className={settingsStyles.previewStickyCol}>
                            <SiteNoticesLivePreview
                                siteName={configData?.site_name || "LifeHub"}
                                supportEmail={configData?.support_email || configData?.contact_email || ""}
                                notice={activeNotice}
                            />
                        </div>
                    </div>
                </form>
            </FormProvider>
        </SettingsSectionShell>
    );
}
