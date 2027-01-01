"use client";

import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FiImage, FiRotateCcw, FiSave } from "react-icons/fi";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import FormSelect from "@/components/common/forms/FormSelect";
import FormColorInput from "@/components/common/forms/FormColorInput";
import {
    BrandingLivePreview,
    SettingsAssetField,
    SettingsSectionShell,
} from "@/components/dashboard/settings";
import {
    resolveSettingAssetPreview,
    useProjectVariablesSection,
} from "@/components/dashboard/settings/useProjectVariablesSection";
import { useSnackbar } from "@/context/SnackbarContext";
import { extractErrorMessage } from "@/utils/errorHandler";
import { DEFAULT_THEME_CONFIG } from "@/lib/defaultSiteBootstrap";
import {
    ALL_THEME_COLOR_KEYS,
    EDITORIAL_FONT_OPTIONS,
    PRIMARY_FONT_OPTIONS,
    THEME_COLOR_GROUPS,
    auditPaletteContrast,
    repairPaletteContrast,
} from "@/lib/siteTheme";
import { projectVariablesSchema } from "@/lib/validations/dashboard/settings/settingsValidation";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

const brandingShape = {
    site_name: projectVariablesSchema.shape.site_name,
    site_tagline: projectVariablesSchema.shape.site_tagline,
    common_bucket_path: projectVariablesSchema.shape.common_bucket_path,
    logo_url: projectVariablesSchema.shape.logo_url,
    dark_logo_url: projectVariablesSchema.shape.dark_logo_url,
    favicon_url: projectVariablesSchema.shape.favicon_url,
    theme_color: projectVariablesSchema.shape.theme_color,
    font_key: projectVariablesSchema.shape.font_key,
    editorial_font_key: projectVariablesSchema.shape.editorial_font_key,
    theme_radius: projectVariablesSchema.shape.theme_radius,
};
for (const key of ALL_THEME_COLOR_KEYS) {
    brandingShape[`light_${key}`] = projectVariablesSchema.shape[`light_${key}`];
    brandingShape[`dark_${key}`] = projectVariablesSchema.shape[`dark_${key}`];
}
const brandingSchema = z.object(brandingShape);

const LOGO_ASPECT_OPTIONS = [
    { label: "Free", value: undefined },
    { label: "3:1 Wide", value: 3 },
    { label: "16:9", value: 16 / 9 },
    { label: "1:1 Square", value: 1 },
];

const FAVICON_ASPECT_OPTIONS = [
    { label: "1:1 Square", value: 1 },
];

function buildModeDefaults(mode, source = {}) {
    const defaults = DEFAULT_THEME_CONFIG[mode];
    const out = {};
    for (const key of ALL_THEME_COLOR_KEYS) {
        out[`${mode}_${key}`] = source?.[key] || defaults[key];
    }
    return out;
}

function collectModePalette(formValues, mode) {
    const out = {};
    for (const key of ALL_THEME_COLOR_KEYS) {
        out[key] = formValues[`${mode}_${key}`] || DEFAULT_THEME_CONFIG[mode][key];
    }
    return out;
}

export default function BrandingSettingsPage() {
    const { showSnackbar } = useSnackbar();
    const [pendingFiles, setPendingFiles] = useState({});
    const pendingFilesRef = useRef({});
    pendingFilesRef.current = pendingFiles;

    useEffect(() => {
        return () => {
            Object.values(pendingFilesRef.current).forEach((entry) => {
                if (entry?.previewUrl?.startsWith("blob:")) {
                    URL.revokeObjectURL(entry.previewUrl);
                }
            });
        };
    }, []);

    const setStagedFile = (fieldKey, file, previewUrl) => {
        setPendingFiles((prev) => {
            const existing = prev[fieldKey];
            if (existing?.previewUrl?.startsWith("blob:") && existing.previewUrl !== previewUrl) {
                URL.revokeObjectURL(existing.previewUrl);
            }
            if (!file) {
                const next = { ...prev };
                delete next[fieldKey];
                return next;
            }
            return { ...prev, [fieldKey]: { file, previewUrl } };
        });
    };

    const clearAllStagedFiles = () => {
        setPendingFiles((prev) => {
            Object.values(prev).forEach((entry) => {
                if (entry?.previewUrl?.startsWith("blob:")) {
                    URL.revokeObjectURL(entry.previewUrl);
                }
            });
            return {};
        });
    };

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
        resolver: zodResolver(brandingSchema),
        mode: "onChange",
        reValidateMode: "onChange",
        defaultValues: {
            site_name: "LifeHub",
            site_tagline: "",
            common_bucket_path: "",
            logo_url: "",
            dark_logo_url: "",
            favicon_url: "",
            theme_color: "",
            font_key: DEFAULT_THEME_CONFIG.font_key,
            editorial_font_key: DEFAULT_THEME_CONFIG.editorial_font_key,
            theme_radius: DEFAULT_THEME_CONFIG.radius,
            ...buildModeDefaults("light"),
            ...buildModeDefaults("dark"),
        },
    });

    useEffect(() => {
        if (!configData) return;
        const light = configData.theme_config?.light || {};
        const dark = configData.theme_config?.dark || {};
        methods.reset({
            site_name: configData.site_name || "LifeHub",
            site_tagline: configData.site_tagline || "",
            common_bucket_path: configData.common_bucket_path || "",
            logo_url: configData.logo_url || "",
            dark_logo_url: configData.dark_logo_url || "",
            favicon_url: configData.favicon_url || "",
            theme_color: serverVars.theme_color || "",
            font_key: configData.font_key || DEFAULT_THEME_CONFIG.font_key,
            editorial_font_key: configData.editorial_font_key || DEFAULT_THEME_CONFIG.editorial_font_key,
            theme_radius: configData.theme_config?.radius || DEFAULT_THEME_CONFIG.radius,
            ...buildModeDefaults("light", light),
            ...buildModeDefaults("dark", dark),
        });
    }, [configData, serverVars, methods]);

    const watchedValues = methods.watch();
    const bucketPath = watchedValues.common_bucket_path || "";
    const liveLightPalette = collectModePalette(watchedValues, "light");
    const liveDarkPalette = collectModePalette(watchedValues, "dark");
    const lightContrastIssues = auditPaletteContrast(liveLightPalette);
    const darkContrastIssues = auditPaletteContrast(liveDarkPalette);

    const handleAutoFixContrast = () => {
        const fixedLight = repairPaletteContrast(liveLightPalette);
        const fixedDark = repairPaletteContrast(liveDarkPalette);
        for (const key of ALL_THEME_COLOR_KEYS) {
            methods.setValue(`light_${key}`, fixedLight[key], { shouldValidate: true, shouldDirty: true });
            methods.setValue(`dark_${key}`, fixedDark[key], { shouldValidate: true, shouldDirty: true });
        }
        showSnackbar("Low-contrast colors auto-adjusted. Click Save Branding & Theme to apply.", "info", 4500);
    };

    const handleResetDefaults = () => {
        methods.setValue("font_key", DEFAULT_THEME_CONFIG.font_key, { shouldValidate: true, shouldDirty: true });
        methods.setValue("editorial_font_key", DEFAULT_THEME_CONFIG.editorial_font_key, { shouldValidate: true, shouldDirty: true });
        methods.setValue("theme_radius", DEFAULT_THEME_CONFIG.radius, { shouldValidate: true, shouldDirty: true });
        methods.setValue("theme_color", "", { shouldValidate: true, shouldDirty: true });
        for (const [key, value] of Object.entries(DEFAULT_THEME_CONFIG.light)) {
            methods.setValue(`light_${key}`, value, { shouldValidate: true, shouldDirty: true });
        }
        for (const [key, value] of Object.entries(DEFAULT_THEME_CONFIG.dark)) {
            methods.setValue(`dark_${key}`, value, { shouldValidate: true, shouldDirty: true });
        }
        showSnackbar("Theme reset to defaults. Click Save Branding & Theme to apply.", "info", 4500);
    };

    const onSubmit = async (formData) => {
        const themeConfig = {
            radius: formData.theme_radius,
            light: collectModePalette(formData, "light"),
            dark: collectModePalette(formData, "dark"),
        };
        const variables = {
            theme_color: (formData.theme_color || "").trim(),
        };
        const hasStagedFiles = Object.keys(pendingFiles).length > 0;

        let payload;
        if (hasStagedFiles) {
            const fd = new FormData();
            fd.append("site_name", formData.site_name || "");
            fd.append("site_tagline", formData.site_tagline || "");
            fd.append("common_bucket_path", (formData.common_bucket_path || "").trim().replace(/\/+$/, ""));
            fd.append("logo_url", (formData.logo_url || "").trim());
            fd.append("dark_logo_url", (formData.dark_logo_url || "").trim());
            fd.append("favicon_url", (formData.favicon_url || "").trim());
            fd.append("font_key", formData.font_key);
            fd.append("editorial_font_key", formData.editorial_font_key);
            fd.append("theme_config", JSON.stringify(themeConfig));
            fd.append("variables", JSON.stringify(variables));
            Object.entries(pendingFiles).forEach(([fieldKey, entry]) => {
                if (entry?.file) {
                    fd.append(fieldKey, entry.file);
                }
            });
            payload = fd;
        } else {
            payload = {
                site_name: formData.site_name,
                site_tagline: formData.site_tagline,
                common_bucket_path: (formData.common_bucket_path || "").trim().replace(/\/+$/, ""),
                logo_url: (formData.logo_url || "").trim(),
                dark_logo_url: (formData.dark_logo_url || "").trim(),
                favicon_url: (formData.favicon_url || "").trim(),
                font_key: formData.font_key,
                editorial_font_key: formData.editorial_font_key,
                theme_config: themeConfig,
                variables,
            };
        }

        const ok = await saveSection(payload, "Branding & theme saved and SSR cache synced.");
        if (ok && hasStagedFiles) {
            clearAllStagedFiles();
        }
    };

    if (pvLoading && !configData) return <Loader text="Loading branding & theme settings..." />;
    if (pvError && !configData) {
        return (
            <ErrorState
                message={extractErrorMessage(pvError, "Unable to fetch branding settings.")}
                errorType="error"
                onRetry={() => refetchPv()}
                retryMsg="Refresh"
            />
        );
    }

    return (
        <SettingsSectionShell
            icon={FiImage}
            title="Branding & Theme"
            subtitle="Upload & crop logos/favicon or provide manual URLs, pick fonts, radius, and light/dark color palettes with live preview."
            configData={configData}
            isRefreshing={isRefreshingCache}
            onRefreshCache={handleRefreshPublicCache}
            lastWebhookStatus={lastWebhookStatus}
        >
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)} className={settingsStyles.previewTwoColLayout}>
                    <div className="space-y-4">
                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>Identity &amp; CDN Bucket</h2>
                            <div className={settingsStyles.formGridTwo}>
                                <FormInput name="site_name" label="Project / Site Name" placeholder="LifeHub" required />
                                <FormInput name="site_tagline" label="Site Tagline" placeholder="Short project tagline" />
                            </div>
                            <FormInput
                                name="common_bucket_path"
                                label="Common Bucket Path ($bucket_path)"
                                placeholder="https://example.supabase.co/storage/v1/object/public/LifeHub"
                                description="Substituted automatically wherever assets use $bucket_path/..."
                            />
                        </div>

                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>Logos &amp; Favicon</h2>
                            <SettingsAssetField
                                name="logo_url"
                                label="Light Mode Logo"
                                assetType="logo"
                                bucketPath={bucketPath}
                                aspectRatio={3}
                                aspectOptions={LOGO_ASPECT_OPTIONS}
                                cropTitle="Crop Light Mode Logo"
                                previewSurface="light"
                                placeholder="$bucket_path/branding/logo-light.png"
                                description="Transparent PNG, WebP, or SVG recommended. Uploaded in one request when you click Save."
                                pendingFile={pendingFiles.logo_file?.file || null}
                                pendingPreviewUrl={pendingFiles.logo_file?.previewUrl || ""}
                                onPendingFileChange={(file, previewUrl) => setStagedFile("logo_file", file, previewUrl)}
                                disabled={isSaving}
                            />
                            <SettingsAssetField
                                name="dark_logo_url"
                                label="Dark Mode Logo (Optional)"
                                assetType="dark_logo"
                                bucketPath={bucketPath}
                                aspectRatio={3}
                                aspectOptions={LOGO_ASPECT_OPTIONS}
                                cropTitle="Crop Dark Mode Logo"
                                previewSurface="dark"
                                placeholder="$bucket_path/branding/logo-dark.png"
                                description="Shown in dark mode; falls back to Light Mode Logo if empty."
                                pendingFile={pendingFiles.dark_logo_file?.file || null}
                                pendingPreviewUrl={pendingFiles.dark_logo_file?.previewUrl || ""}
                                onPendingFileChange={(file, previewUrl) => setStagedFile("dark_logo_file", file, previewUrl)}
                                disabled={isSaving}
                            />
                            <SettingsAssetField
                                name="favicon_url"
                                label="Favicon / App Icon"
                                assetType="favicon"
                                bucketPath={bucketPath}
                                aspectRatio={1}
                                aspectOptions={FAVICON_ASPECT_OPTIONS}
                                cropTitle="Crop Square Favicon (1:1)"
                                previewSurface="light"
                                placeholder="$bucket_path/branding/favicon.png"
                                description="Square PNG, ICO, or SVG for browser tabs & Apple touch icon."
                                pendingFile={pendingFiles.favicon_file?.file || null}
                                pendingPreviewUrl={pendingFiles.favicon_file?.previewUrl || ""}
                                onPendingFileChange={(file, previewUrl) => setStagedFile("favicon_file", file, previewUrl)}
                                disabled={isSaving}
                            />
                        </div>

                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>Typography &amp; Base Radius</h2>
                            <div className={settingsStyles.formGridTwo}>
                                <FormSelect
                                    name="font_key"
                                    label="Primary Font"
                                    options={PRIMARY_FONT_OPTIONS}
                                    emptyOption={false}
                                    required
                                />
                                <FormSelect
                                    name="editorial_font_key"
                                    label="Editorial Accent Font"
                                    options={EDITORIAL_FONT_OPTIONS}
                                    emptyOption={false}
                                    required
                                />
                            </div>
                            <div className={settingsStyles.formGridTwo}>
                                <FormInput
                                    name="theme_radius"
                                    label="Base Border Radius"
                                    placeholder="0.65rem"
                                    required
                                    description="e.g. 0.65rem or 10px"
                                />
                                <FormColorInput
                                    name="theme_color"
                                    label="Mobile Browser Theme Color (Optional)"
                                    fallbackColor={liveLightPalette.primary}
                                />
                            </div>
                        </div>

                        <div className={settingsStyles.panelCard}>
                            <div className={settingsStyles.panelHeader}>
                                <h2 className={settingsStyles.panelTitle}>Theme Palette (Light &amp; Dark)</h2>
                                <div className={settingsStyles.headerActions}>
                                    {(lightContrastIssues.length > 0 || darkContrastIssues.length > 0) && (
                                        <Button type="button" variant="primary" size="sm" onClick={handleAutoFixContrast}>
                                            Auto-Fix Contrast
                                        </Button>
                                    )}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        icon={<FiRotateCcw />}
                                        onClick={handleResetDefaults}
                                    >
                                        Reset Defaults
                                    </Button>
                                </div>
                            </div>

                            {(lightContrastIssues.length > 0 || darkContrastIssues.length > 0) && (
                                <div className={`${settingsStyles.statusCallout} ${settingsStyles.statusCalloutWarning}`}>
                                    <strong>Contrast Warning:</strong>
                                    <span>
                                        {[
                                            ...lightContrastIssues.map((i) => `Light: ${i.label} (${i.ratio}:1)`),
                                            ...darkContrastIssues.map((i) => `Dark: ${i.label} (${i.ratio}:1)`),
                                        ].join(" • ")}
                                    </span>
                                </div>
                            )}

                            <div className={settingsStyles.formGridTwo}>
                                <div className={settingsStyles.sectionBox}>
                                    <h3 className={settingsStyles.sectionSubTitle}>Light Mode</h3>
                                    {THEME_COLOR_GROUPS.map((group) => (
                                        <div key={`light-${group.id}`} className={settingsStyles.paletteGroupBox}>
                                            <h4 className={settingsStyles.paletteGroupTitle}>{group.title}</h4>
                                            <div className={settingsStyles.formGridTwo}>
                                                {group.fields.map((field) => (
                                                    <FormColorInput
                                                        key={`light_${field.key}`}
                                                        name={`light_${field.key}`}
                                                        label={field.label}
                                                        fallbackColor={DEFAULT_THEME_CONFIG.light[field.key]}
                                                        required
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className={settingsStyles.sectionBox}>
                                    <h3 className={settingsStyles.sectionSubTitle}>Dark Mode</h3>
                                    {THEME_COLOR_GROUPS.map((group) => (
                                        <div key={`dark-${group.id}`} className={settingsStyles.paletteGroupBox}>
                                            <h4 className={settingsStyles.paletteGroupTitle}>{group.title}</h4>
                                            <div className={settingsStyles.formGridTwo}>
                                                {group.fields.map((field) => (
                                                    <FormColorInput
                                                        key={`dark_${field.key}`}
                                                        name={`dark_${field.key}`}
                                                        label={field.label}
                                                        fallbackColor={DEFAULT_THEME_CONFIG.dark[field.key]}
                                                        required
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className={settingsStyles.cardFooterRow}>
                                <span className={settingsStyles.sectionHint}>
                                    Saving updates DB, refreshes home-summary snapshot, and revalidates Next.js cache.
                                </span>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    icon={<FiSave />}
                                    isLoading={isSaving}
                                    loadingText="Saving..."
                                >
                                    Save Branding &amp; Theme
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className={settingsStyles.previewStickyCol}>
                        <BrandingLivePreview
                            siteName={watchedValues.site_name}
                            siteTagline={watchedValues.site_tagline}
                            lightLogoUrl={
                                pendingFiles.logo_file?.previewUrl ||
                                resolveSettingAssetPreview(watchedValues.logo_url, bucketPath)
                            }
                            darkLogoUrl={
                                pendingFiles.dark_logo_file?.previewUrl ||
                                resolveSettingAssetPreview(watchedValues.dark_logo_url, bucketPath)
                            }
                            faviconUrl={
                                pendingFiles.favicon_file?.previewUrl ||
                                resolveSettingAssetPreview(watchedValues.favicon_url, bucketPath)
                            }
                            themeColor={watchedValues.theme_color}
                            fontKey={watchedValues.font_key}
                            editorialFontKey={watchedValues.editorial_font_key}
                            radius={watchedValues.theme_radius}
                            lightPalette={liveLightPalette}
                            darkPalette={liveDarkPalette}
                        />
                    </div>
                </form>
            </FormProvider>
        </SettingsSectionShell>
    );
}
