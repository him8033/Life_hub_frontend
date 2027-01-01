"use client";

import { useEffect, useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiBell, FiRotateCcw, FiSave } from "react-icons/fi";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import FormSelect from "@/components/common/forms/FormSelect";
import FormCheckbox from "@/components/common/forms/FormCheckbox";
import FormColorInput from "@/components/common/forms/FormColorInput";
import {
    SettingsSectionShell,
    SnackbarLivePreview,
} from "@/components/dashboard/settings";
import { useProjectVariablesSection } from "@/components/dashboard/settings/useProjectVariablesSection";
import { useSnackbar } from "@/context/SnackbarContext";
import { extractErrorMessage } from "@/utils/errorHandler";
import { DEFAULT_SITE_BOOTSTRAP } from "@/lib/defaultSiteBootstrap";
import {
    resolveSnackbarSettings,
    SNACKBAR_POSITION_OPTIONS,
} from "@/lib/snackbarConfig";
import { notificationSnackbarSettingsSchema } from "@/lib/validations/dashboard/settings/settingsValidation";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

const DEF_VARS = DEFAULT_SITE_BOOTSTRAP.public_variables;

const DEFAULT_FORM_VALUES = {
    snackbar_position: DEF_VARS.snackbar_position,
    snackbar_duration_ms: DEF_VARS.snackbar_duration_ms,
    snackbar_force_global_duration: DEF_VARS.snackbar_force_global_duration,
    snackbar_min_width: DEF_VARS.snackbar_min_width,
    snackbar_max_width: DEF_VARS.snackbar_max_width,
    snackbar_min_height: DEF_VARS.snackbar_min_height,
    snackbar_border_radius: DEF_VARS.snackbar_border_radius,
    snackbar_offset_px: DEF_VARS.snackbar_offset_px,
    snackbar_show_close_button: DEF_VARS.snackbar_show_close_button,
    snackbar_show_countdown: DEF_VARS.snackbar_show_countdown,
    snackbar_show_progress_bar: DEF_VARS.snackbar_show_progress_bar,
    snackbar_show_left_strip: DEF_VARS.snackbar_show_left_strip,
    snackbar_show_icon: DEF_VARS.snackbar_show_icon,
    snackbar_pause_on_hover: DEF_VARS.snackbar_pause_on_hover,
    snackbar_bg_color: "",
    snackbar_text_color: "",
    snackbar_muted_text_color: "",
    snackbar_success_color: "",
    snackbar_error_color: "",
    snackbar_warning_color: "",
    snackbar_info_color: "",
};

const COLOR_OVERRIDE_FIELDS = [
    {
        name: "snackbar_bg_color",
        label: "Background Color",
        placeholder: "Theme card",
        fallbackColor: "#ffffff",
        description: "Blank inherits var(--card)",
    },
    {
        name: "snackbar_text_color",
        label: "Message Text Color",
        placeholder: "Theme foreground",
        fallbackColor: "#1f2937",
        description: "Blank inherits var(--foreground)",
    },
    {
        name: "snackbar_muted_text_color",
        label: "Countdown / Close Color",
        placeholder: "Theme muted",
        fallbackColor: "#6b7280",
        description: "Blank inherits var(--muted-foreground)",
    },
    {
        name: "snackbar_success_color",
        label: "Success Accent",
        placeholder: "Theme success",
        fallbackColor: "#10b981",
        description: "Blank inherits var(--success)",
    },
    {
        name: "snackbar_error_color",
        label: "Error Accent",
        placeholder: "Theme error",
        fallbackColor: "#dc2626",
        description: "Blank inherits var(--error)",
    },
    {
        name: "snackbar_warning_color",
        label: "Warning Accent",
        placeholder: "Theme warning",
        fallbackColor: "#f59e0b",
        description: "Blank inherits var(--warning)",
    },
    {
        name: "snackbar_info_color",
        label: "Info Accent",
        placeholder: "Theme primary",
        fallbackColor: "#667eea",
        description: "Blank inherits var(--primary)",
    },
];

export default function NotificationSettingsPage() {
    const { showSnackbar } = useSnackbar();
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
        resolver: zodResolver(notificationSnackbarSettingsSchema),
        mode: "onChange",
        reValidateMode: "onChange",
        defaultValues: DEFAULT_FORM_VALUES,
    });

    useEffect(() => {
        if (!configData) return;
        const v = (key, fallback) =>
            serverVars[key] !== undefined && serverVars[key] !== null ? serverVars[key] : fallback;
        methods.reset({
            snackbar_position: v("snackbar_position", DEFAULT_FORM_VALUES.snackbar_position),
            snackbar_duration_ms: Number(v("snackbar_duration_ms", DEFAULT_FORM_VALUES.snackbar_duration_ms)),
            snackbar_force_global_duration: Boolean(
                v("snackbar_force_global_duration", DEFAULT_FORM_VALUES.snackbar_force_global_duration)
            ),
            snackbar_min_width: Number(v("snackbar_min_width", DEFAULT_FORM_VALUES.snackbar_min_width)),
            snackbar_max_width: Number(v("snackbar_max_width", DEFAULT_FORM_VALUES.snackbar_max_width)),
            snackbar_min_height: Number(v("snackbar_min_height", DEFAULT_FORM_VALUES.snackbar_min_height)),
            snackbar_border_radius: Number(
                v("snackbar_border_radius", DEFAULT_FORM_VALUES.snackbar_border_radius)
            ),
            snackbar_offset_px: Number(v("snackbar_offset_px", DEFAULT_FORM_VALUES.snackbar_offset_px)),
            snackbar_show_close_button:
                v("snackbar_show_close_button", DEFAULT_FORM_VALUES.snackbar_show_close_button) !== false,
            snackbar_show_countdown:
                v("snackbar_show_countdown", DEFAULT_FORM_VALUES.snackbar_show_countdown) !== false,
            snackbar_show_progress_bar:
                v("snackbar_show_progress_bar", DEFAULT_FORM_VALUES.snackbar_show_progress_bar) !== false,
            snackbar_show_left_strip:
                v("snackbar_show_left_strip", DEFAULT_FORM_VALUES.snackbar_show_left_strip) !== false,
            snackbar_show_icon:
                v("snackbar_show_icon", DEFAULT_FORM_VALUES.snackbar_show_icon) !== false,
            snackbar_pause_on_hover:
                v("snackbar_pause_on_hover", DEFAULT_FORM_VALUES.snackbar_pause_on_hover) !== false,
            snackbar_bg_color: v("snackbar_bg_color", ""),
            snackbar_text_color: v("snackbar_text_color", ""),
            snackbar_muted_text_color: v("snackbar_muted_text_color", ""),
            snackbar_success_color: v("snackbar_success_color", ""),
            snackbar_error_color: v("snackbar_error_color", ""),
            snackbar_warning_color: v("snackbar_warning_color", ""),
            snackbar_info_color: v("snackbar_info_color", ""),
        });
    }, [configData, serverVars, methods]);

    const watched = methods.watch();
    const draftConfig = useMemo(() => resolveSnackbarSettings(watched), [watched]);

    const handleClearColors = () => {
        COLOR_OVERRIDE_FIELDS.forEach((field) => {
            methods.setValue(field.name, "", { shouldValidate: true, shouldDirty: true });
        });
        showSnackbar("Color overrides cleared — theme tokens will be used after saving.", "info", 4000);
    };

    const handleResetDefaults = () => {
        Object.entries(DEFAULT_FORM_VALUES).forEach(([key, val]) => {
            methods.setValue(key, val, { shouldValidate: true, shouldDirty: true });
        });
        showSnackbar("Reset to defaults. Click Save Notification Settings to apply.", "info", 4500);
    };

    const handleTestToast = (type, message) => {
        showSnackbar(message, type, draftConfig.durationMs, draftConfig);
    };

    const onSubmit = async (formData) => {
        const variables = {
            snackbar_position: formData.snackbar_position,
            snackbar_duration_ms: Number(formData.snackbar_duration_ms),
            snackbar_force_global_duration: Boolean(formData.snackbar_force_global_duration),
            snackbar_min_width: Number(formData.snackbar_min_width),
            snackbar_max_width: Number(formData.snackbar_max_width),
            snackbar_min_height: Number(formData.snackbar_min_height),
            snackbar_border_radius: Number(formData.snackbar_border_radius),
            snackbar_offset_px: Number(formData.snackbar_offset_px),
            snackbar_show_close_button: Boolean(formData.snackbar_show_close_button),
            snackbar_show_countdown: Boolean(formData.snackbar_show_countdown),
            snackbar_show_progress_bar: Boolean(formData.snackbar_show_progress_bar),
            snackbar_show_left_strip: Boolean(formData.snackbar_show_left_strip),
            snackbar_show_icon: Boolean(formData.snackbar_show_icon),
            snackbar_pause_on_hover: Boolean(formData.snackbar_pause_on_hover),
            snackbar_bg_color: (formData.snackbar_bg_color || "").trim(),
            snackbar_text_color: (formData.snackbar_text_color || "").trim(),
            snackbar_muted_text_color: (formData.snackbar_muted_text_color || "").trim(),
            snackbar_success_color: (formData.snackbar_success_color || "").trim(),
            snackbar_error_color: (formData.snackbar_error_color || "").trim(),
            snackbar_warning_color: (formData.snackbar_warning_color || "").trim(),
            snackbar_info_color: (formData.snackbar_info_color || "").trim(),
        };
        await saveSection(
            { variables },
            "Notification snackbar settings saved and SSR cache synced."
        );
    };

    if (pvLoading && !configData) {
        return <Loader text="Loading notification snackbar settings..." />;
    }

    if (pvError && !configData) {
        return (
            <ErrorState
                message={extractErrorMessage(pvError, "Unable to fetch notification settings.")}
                errorType="error"
                onRetry={() => refetchPv()}
                retryMsg="Refresh"
            />
        );
    }

    return (
        <SettingsSectionShell
            icon={FiBell}
            title="Notification Snackbar Settings"
            subtitle="Control toast position, timer, width, height, radius, close button, countdown, progress bar, pause on hover, and optional colors globally."
            configData={configData}
            isRefreshing={isRefreshingCache}
            onRefreshCache={handleRefreshPublicCache}
            lastWebhookStatus={lastWebhookStatus}
        >
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)} className={settingsStyles.previewTwoColLayout}>
                    <div className="space-y-4">
                        {/* Position */}
                        <div className={settingsStyles.panelCard}>
                            <div className={settingsStyles.panelHeader}>
                                <h2 className={settingsStyles.panelTitle}>Screen Position</h2>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    icon={<FiRotateCcw size={13} />}
                                    onClick={handleResetDefaults}
                                >
                                    Reset Defaults
                                </Button>
                            </div>

                            <div className={settingsStyles.positionPickerGrid} role="radiogroup" aria-label="Snackbar screen position">
                                {SNACKBAR_POSITION_OPTIONS.map((opt) => {
                                    const active = watched.snackbar_position === opt.value;
                                    return (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            role="radio"
                                            aria-checked={active}
                                            onClick={() =>
                                                methods.setValue("snackbar_position", opt.value, {
                                                    shouldValidate: true,
                                                    shouldDirty: true,
                                                })
                                            }
                                            className={`${settingsStyles.positionPickerBtn} ${
                                                active ? settingsStyles.positionPickerBtnActive : ""
                                            }`}
                                        >
                                            <span className={settingsStyles.positionMiniScreen} aria-hidden="true">
                                                <span
                                                    className={`${settingsStyles.positionMiniDot} ${
                                                        settingsStyles[`posDot_${opt.value}`]
                                                    }`}
                                                />
                                            </span>
                                            <span>{opt.label}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <FormSelect
                                name="snackbar_position"
                                label="Position Value"
                                options={SNACKBAR_POSITION_OPTIONS}
                                emptyOption={false}
                                required
                            />
                        </div>

                        {/* Dimensions & Spacing */}
                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>Dimensions &amp; Spacing</h2>
                            <div className={settingsStyles.formGridTwo}>
                                <FormInput
                                    name="snackbar_min_width"
                                    label="Min Width (px)"
                                    type="number"
                                    required
                                    description="220–640 px"
                                />
                                <FormInput
                                    name="snackbar_max_width"
                                    label="Max Width (px)"
                                    type="number"
                                    required
                                    description="260–900 px (≥ min width)"
                                />
                                <FormInput
                                    name="snackbar_min_height"
                                    label="Min Height (px)"
                                    type="number"
                                    required
                                    description="40–240 px"
                                />
                                <FormInput
                                    name="snackbar_border_radius"
                                    label="Border Radius (px)"
                                    type="number"
                                    required
                                    description="0–32 px"
                                />
                                <FormInput
                                    name="snackbar_offset_px"
                                    label="Edge Offset (px)"
                                    type="number"
                                    required
                                    description="Distance from viewport edge (8–96 px)"
                                />
                            </div>
                        </div>

                        {/* Timer & Visibility Controls */}
                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>Timer &amp; Controls</h2>
                            <div className={settingsStyles.formGridTwo}>
                                <FormInput
                                    name="snackbar_duration_ms"
                                    label="Default Timer (ms)"
                                    type="number"
                                    required
                                    description="1000–30000 ms (5000 = 5 seconds)"
                                />
                                <div className={settingsStyles.sectionBox}>
                                    <FormCheckbox
                                        name="snackbar_force_global_duration"
                                        label="Force Global Timer Everywhere"
                                    />
                                    <p className={settingsStyles.sectionHint}>
                                        When enabled, overrides hardcoded per-action durations (e.g. 4s/6s) with the timer above.
                                    </p>
                                </div>
                            </div>

                            <div className={settingsStyles.toggleCheckGrid}>
                                <FormCheckbox
                                    name="snackbar_show_close_button"
                                    label="Show Close (Cross) Button"
                                />
                                <FormCheckbox
                                    name="snackbar_show_countdown"
                                    label="Show Countdown Text"
                                />
                                <FormCheckbox
                                    name="snackbar_show_progress_bar"
                                    label="Show Bottom Progress Bar"
                                />
                                <FormCheckbox
                                    name="snackbar_show_left_strip"
                                    label="Show Left Accent Strip"
                                />
                                <FormCheckbox
                                    name="snackbar_show_icon"
                                    label="Show Status Icon"
                                />
                                <FormCheckbox
                                    name="snackbar_pause_on_hover"
                                    label="Pause Timer on Hover"
                                />
                            </div>
                        </div>

                        {/* Optional Colors */}
                        <div className={settingsStyles.panelCard}>
                            <div className={settingsStyles.panelHeader}>
                                <div>
                                    <h2 className={settingsStyles.panelTitle}>Color Overrides (Optional)</h2>
                                    <p className={settingsStyles.sectionHint}>
                                        Leave any field blank to automatically inherit Light/Dark colors from Branding &amp; Theme.
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleClearColors}
                                >
                                    Use Theme Colors
                                </Button>
                            </div>

                            <div className={settingsStyles.formGridTwo}>
                                {COLOR_OVERRIDE_FIELDS.map((field) => (
                                    <FormColorInput
                                        key={field.name}
                                        name={field.name}
                                        label={field.label}
                                        placeholder={field.placeholder}
                                        fallbackColor={field.fallbackColor}
                                        description={field.description}
                                    />
                                ))}
                            </div>

                            <div className={settingsStyles.cardFooterRow}>
                                <span className={settingsStyles.sectionHint}>
                                    Applies globally across public, auth, and dashboard screens via SSR bootstrap.
                                </span>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    icon={<FiSave />}
                                    isLoading={isSaving}
                                    loadingText="Saving..."
                                >
                                    Save Notification Settings
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className={settingsStyles.previewStickyCol}>
                        <SnackbarLivePreview
                            config={draftConfig}
                            onTestToast={handleTestToast}
                        />
                    </div>
                </form>
            </FormProvider>
        </SettingsSectionShell>
    );
}
