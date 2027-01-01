"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    FiArrowLeft,
    FiDatabase,
    FiGlobe,
    FiSave,
    FiSettings,
    FiShield,
    FiSliders,
} from "react-icons/fi";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import FormSelect from "@/components/common/forms/FormSelect";
import FormCheckbox from "@/components/common/forms/FormCheckbox";
import {
    useGetGlobalSystemSettingsQuery,
    useUpdateGlobalSystemSettingsMutation,
} from "@/services/api/dashboard/settings/settingsApi";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { useSnackbar } from "@/context/SnackbarContext";
import { extractErrorMessage } from "@/utils/errorHandler";
import { parseCommaSeparatedList } from "@/utils/storage.utils";
import { globalSystemSettingSchema } from "@/lib/validations/dashboard/settings/settingsValidation";
import { ROUTES } from "@/routes/routes.constants";
import listingStyles from "@/styles/common/CommonListing.module.css";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

const POLL_INTERVAL_PRESETS = [
    { value: "5", label: "Every 5 seconds (Fast updates)" },
    { value: "10", label: "Every 10 seconds (Recommended)" },
    { value: "15", label: "Every 15 seconds" },
    { value: "30", label: "Every 30 seconds (Low API traffic)" },
    { value: "60", label: "Every 60 seconds (Minimal traffic)" },
    { value: "120", label: "Every 120 seconds (2 minutes)" },
];

export default function GeneralSettingsPage() {
    const router = useRouter();
    const { showSnackbar } = useSnackbar();
    const { applyBootstrapPreview } = useSiteSettings();

    const {
        data: configRes,
        error: configError,
        isLoading: configLoading,
        refetch: refetchConfig,
    } = useGetGlobalSystemSettingsQuery();

    const [updateConfig, { isLoading: isSaving }] = useUpdateGlobalSystemSettingsMutation();
    const configData = configRes?.data;

    const methods = useForm({
        resolver: zodResolver(globalSystemSettingSchema),
        mode: "onChange",
        reValidateMode: "onChange",
        defaultValues: {
            allow_new_registrations: true,
            allow_social_login: true,
            backup_filename_prefix: "lifehub_db",
            backup_retention_days: 30,
            exclude_sessions_by_default: true,
            excluded_tables_text: "",
            backup_notify_email: "",
            backup_status_poll_interval_seconds: "10",
        },
    });

    useEffect(() => {
        if (configData) {
            methods.reset({
                allow_new_registrations: configData.allow_new_registrations !== false,
                allow_social_login: configData.allow_social_login !== false,
                backup_filename_prefix: configData.backup_filename_prefix || "lifehub_db",
                backup_retention_days: configData.backup_retention_days ?? 30,
                exclude_sessions_by_default: configData.exclude_sessions_by_default !== false,
                excluded_tables_text: (configData.excluded_tables || []).join(", "),
                backup_notify_email: configData.backup_notify_email || "",
                backup_status_poll_interval_seconds: String(
                    configData.backup_status_poll_interval_seconds ?? 10
                ),
            });
        }
    }, [configData, methods]);

    const currentPollSeconds = Number(configData?.backup_status_poll_interval_seconds ?? 10);
    const pollIntervalOptions = POLL_INTERVAL_PRESETS.some(
        (opt) => Number(opt.value) === currentPollSeconds
    )
        ? POLL_INTERVAL_PRESETS
        : [
              ...POLL_INTERVAL_PRESETS,
              {
                  value: String(currentPollSeconds),
                  label: `Every ${currentPollSeconds} seconds (Custom)`,
              },
          ].sort((a, b) => Number(a.value) - Number(b.value));

    const handleSaveConfig = async (formData) => {
        try {
            const payload = {
                allow_new_registrations: !!formData.allow_new_registrations,
                allow_social_login: !!formData.allow_social_login,
                backup_filename_prefix: formData.backup_filename_prefix,
                backup_retention_days: Number(formData.backup_retention_days),
                exclude_sessions_by_default: !!formData.exclude_sessions_by_default,
                excluded_tables: parseCommaSeparatedList(formData.excluded_tables_text, false),
                backup_notify_email: formData.backup_notify_email,
                backup_status_poll_interval_seconds: Number(
                    formData.backup_status_poll_interval_seconds
                ),
            };
            const res = await updateConfig(payload).unwrap();
            if (res?.data?.public_bootstrap) {
                applyBootstrapPreview(res.data.public_bootstrap);
            }
            router.refresh();
            showSnackbar(res.message || "Platform settings updated successfully", "success", 5000);
            refetchConfig();
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Failed to update settings"), "error", 6000);
        }
    };

    if (configLoading && !configData) {
        return <Loader text="Loading general system settings..." />;
    }

    if (configError && !configData) {
        return (
            <ErrorState
                message={extractErrorMessage(configError, "Unable to fetch system settings.")}
                errorType="error"
                onRetry={() => refetchConfig()}
                retryMsg="Refresh"
            />
        );
    }

    return (
        <div className={listingStyles.pageContainer}>
            <div className={listingStyles.pageHeader}>
                <div className={listingStyles.pageTitleWrapper}>
                    <FiSettings className={listingStyles.pageIcon} />
                    <div>
                        <h1 className={listingStyles.pageTitle}>General Settings</h1>
                        <p className={settingsStyles.sectionHint}>
                            Configure user access controls, backup policy defaults, status polling interval, and backup alert email.
                        </p>
                    </div>
                </div>
                <div className={settingsStyles.headerActions}>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.HOME}>
                        <Button variant="outline" icon={<FiArrowLeft />}>
                            All Settings
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.VARIABLES}>
                        <Button variant="primary" icon={<FiGlobe />}>
                            Variables &amp; SSR Cache
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.DATABASE}>
                        <Button variant="outline" icon={<FiDatabase />}>
                            Database Backup &amp; Migration
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.STORAGE.SECURITY}>
                        <Button variant="outline" icon={<FiShield />}>
                            Storage Security
                        </Button>
                    </Link>
                </div>
            </div>

            <div className={settingsStyles.statusCallout} style={{ marginBottom: "var(--spacing-6)" }}>
                <span>
                    Project name, tagline &amp; <code>$bucket_path</code> are managed in{" "}
                    <Link href={ROUTES.DASHBOARD.SETTINGS.BRANDING} style={{ color: "var(--primary)", fontWeight: 600 }}>
                        Branding &amp; Theme
                    </Link>
                    , support &amp; contact emails in{" "}
                    <Link href={ROUTES.DASHBOARD.SETTINGS.CONTACT} style={{ color: "var(--primary)", fontWeight: 600 }}>
                        Contact Us Details
                    </Link>
                    , scheduled maintenance &amp; banners in{" "}
                    <Link href={ROUTES.DASHBOARD.SETTINGS.NOTICES} style={{ color: "var(--primary)", fontWeight: 600 }}>
                        Updates, Offers, Announcements &amp; Maintenance
                    </Link>
                    , and all custom variables in{" "}
                    <Link href={ROUTES.DASHBOARD.SETTINGS.VARIABLES} style={{ color: "var(--primary)", fontWeight: 600 }}>
                        Variables &amp; SSR Cache
                    </Link>
                    .
                </span>
            </div>

            <div className={settingsStyles.panelCard}>
                <div className={settingsStyles.panelHeader}>
                    <h2 className={settingsStyles.panelTitle}>
                        <FiSliders /> Access Controls &amp; Backup Defaults
                    </h2>
                    {configData?.updated_by_email && (
                        <span className={settingsStyles.sectionHint}>
                            Last updated by {configData.updated_by_email}
                        </span>
                    )}
                </div>

                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(handleSaveConfig)} className="space-y-4">
                        <div className={settingsStyles.formGridTwo}>
                            <div className={settingsStyles.sectionBox}>
                                <h3 className={settingsStyles.sectionSubTitle}>User Access Controls</h3>
                                <FormCheckbox
                                    name="allow_new_registrations"
                                    label="Allow New User Registrations"
                                />
                                <FormCheckbox
                                    name="allow_social_login"
                                    label="Allow Google / GitHub Social Login"
                                />
                            </div>

                            <div className={settingsStyles.sectionBox}>
                                <h3 className={settingsStyles.sectionSubTitle}>Database Backup Defaults</h3>
                                <div className={settingsStyles.formGridTwo}>
                                    <FormInput
                                        name="backup_filename_prefix"
                                        label="Backup File Prefix"
                                        placeholder="lifehub_db"
                                        required
                                    />
                                    <FormInput
                                        name="backup_retention_days"
                                        label="Retention Policy (Days)"
                                        type="number"
                                        required
                                    />
                                </div>
                                <FormInput
                                    name="backup_notify_email"
                                    label="Backup Notification Email (Optional)"
                                    type="email"
                                    placeholder="admin@example.com"
                                    description="Receives email alerts when backup export, restore, or clone completes or fails"
                                />
                                <FormSelect
                                    name="backup_status_poll_interval_seconds"
                                    label="Status Check Interval"
                                    options={pollIntervalOptions}
                                    emptyOption={false}
                                    required
                                    description="Interval for polling background restore/clone progress (default: 10s)"
                                />
                                <FormInput
                                    name="excluded_tables_text"
                                    label="Default Excluded Tables (Comma-separated)"
                                    placeholder="e.g. django_session"
                                    description="django_migrations is always protected and included"
                                />
                                <FormCheckbox
                                    name="exclude_sessions_by_default"
                                    label="Exclude transient django_session rows by default"
                                />
                            </div>
                        </div>

                        <div className={settingsStyles.actionRow}>
                            <Button
                                type="submit"
                                variant="primary"
                                icon={<FiSave />}
                                isLoading={isSaving}
                                loadingText="Saving..."
                            >
                                Save Platform Settings
                            </Button>
                        </div>
                    </form>
                </FormProvider>
            </div>
        </div>
    );
}
