"use client";

import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FiSave, FiShare2 } from "react-icons/fi";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import FormTextarea from "@/components/common/forms/FormTextarea";
import {
    FooterSocialLivePreview,
    SettingsSectionShell,
} from "@/components/dashboard/settings";
import {
    resolveSettingAssetPreview,
    useProjectVariablesSection,
} from "@/components/dashboard/settings/useProjectVariablesSection";
import { extractErrorMessage } from "@/utils/errorHandler";
import { DEFAULT_SITE_BOOTSTRAP } from "@/lib/defaultSiteBootstrap";
import { projectVariablesSchema } from "@/lib/validations/dashboard/settings/settingsValidation";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

const DEF_VARS = DEFAULT_SITE_BOOTSTRAP.public_variables;

const socialSchema = z.object({
    social_facebook_url: projectVariablesSchema.shape.social_facebook_url,
    social_twitter_url: projectVariablesSchema.shape.social_twitter_url,
    social_instagram_url: projectVariablesSchema.shape.social_instagram_url,
    social_linkedin_url: projectVariablesSchema.shape.social_linkedin_url,
    social_youtube_url: projectVariablesSchema.shape.social_youtube_url,
    social_github_url: projectVariablesSchema.shape.social_github_url,
    social_whatsapp_url: projectVariablesSchema.shape.social_whatsapp_url,
    footer_description: projectVariablesSchema.shape.footer_description,
    copyright_text: projectVariablesSchema.shape.copyright_text,
});

export default function SocialFooterSettingsPage() {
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
        resolver: zodResolver(socialSchema),
        mode: "onChange",
        reValidateMode: "onChange",
        defaultValues: {
            social_facebook_url: "",
            social_twitter_url: "",
            social_instagram_url: "",
            social_linkedin_url: "",
            social_youtube_url: "",
            social_github_url: "",
            social_whatsapp_url: "",
            footer_description: DEF_VARS.footer_description,
            copyright_text: DEF_VARS.copyright_text,
        },
    });

    useEffect(() => {
        if (!configData) return;
        const v = (key, fallback = "") =>
            serverVars[key] !== undefined && serverVars[key] !== null ? serverVars[key] : fallback;
        methods.reset({
            social_facebook_url: v("social_facebook_url", ""),
            social_twitter_url: v("social_twitter_url", ""),
            social_instagram_url: v("social_instagram_url", ""),
            social_linkedin_url: v("social_linkedin_url", ""),
            social_youtube_url: v("social_youtube_url", ""),
            social_github_url: v("social_github_url", ""),
            social_whatsapp_url: v("social_whatsapp_url", ""),
            footer_description: v("footer_description", DEF_VARS.footer_description),
            copyright_text: v("copyright_text", DEF_VARS.copyright_text),
        });
    }, [configData, serverVars, methods]);

    const watched = methods.watch();
    const bucketPath = configData?.common_bucket_path || "";

    const onSubmit = async (formData) => {
        await saveSection(
            {
                variables: {
                    social_facebook_url: (formData.social_facebook_url || "").trim(),
                    social_twitter_url: (formData.social_twitter_url || "").trim(),
                    social_instagram_url: (formData.social_instagram_url || "").trim(),
                    social_linkedin_url: (formData.social_linkedin_url || "").trim(),
                    social_youtube_url: (formData.social_youtube_url || "").trim(),
                    social_github_url: (formData.social_github_url || "").trim(),
                    social_whatsapp_url: (formData.social_whatsapp_url || "").trim(),
                    footer_description: formData.footer_description || "",
                    copyright_text: formData.copyright_text || "",
                },
            },
            "Footer & social link settings saved and synced."
        );
    };

    if (pvLoading && !configData) return <Loader text="Loading footer & social settings..." />;
    if (pvError && !configData) {
        return (
            <ErrorState
                message={extractErrorMessage(pvError, "Unable to fetch footer & social settings.")}
                errorType="error"
                onRetry={() => refetchPv()}
                retryMsg="Refresh"
            />
        );
    }

    return (
        <SettingsSectionShell
            icon={FiShare2}
            title="Footer & Social Links"
            subtitle="Customize footer copy, copyright template, and public social share profile URLs with a live footer preview."
            configData={configData}
            isRefreshing={isRefreshingCache}
            onRefreshCache={handleRefreshPublicCache}
            lastWebhookStatus={lastWebhookStatus}
        >
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)} className={settingsStyles.previewTwoColLayout}>
                    <div className="space-y-4">
                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>Social Profile URLs</h2>
                            <p className={settingsStyles.sectionHint}>
                                Leave any network blank to hide its icon from the public footer automatically.
                            </p>
                            <div className={settingsStyles.formGridTwo}>
                                <FormInput name="social_facebook_url" label="Facebook URL" type="url" placeholder="https://facebook.com/yourpage" />
                                <FormInput name="social_twitter_url" label="Twitter / X URL" type="url" placeholder="https://x.com/yourhandle" />
                                <FormInput name="social_instagram_url" label="Instagram URL" type="url" placeholder="https://instagram.com/yourhandle" />
                                <FormInput name="social_linkedin_url" label="LinkedIn URL" type="url" placeholder="https://linkedin.com/company/yourcompany" />
                                <FormInput name="social_youtube_url" label="YouTube URL" type="url" placeholder="https://youtube.com/@yourchannel" />
                                <FormInput name="social_github_url" label="GitHub URL" type="url" placeholder="https://github.com/yourorg" />
                                <FormInput name="social_whatsapp_url" label="WhatsApp Link" type="url" placeholder="https://wa.me/919876543210" />
                            </div>
                        </div>

                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>Footer Copy &amp; Copyright</h2>
                            <FormTextarea
                                name="footer_description"
                                label="Footer Description"
                                rows={3}
                                placeholder="Short blurb displayed beneath your brand name in the footer"
                            />
                            <FormInput
                                name="copyright_text"
                                label="Copyright Template"
                                placeholder="© {year} {site_name}. All rights reserved."
                                description="Supports dynamic {year} and {site_name} placeholders"
                            />

                            <div className={settingsStyles.cardFooterRow}>
                                <span className={settingsStyles.sectionHint}>
                                    Changes immediately update the live Footer preview and SSR cache on save.
                                </span>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    icon={<FiSave />}
                                    isLoading={isSaving}
                                    loadingText="Saving..."
                                >
                                    Save Footer &amp; Social
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className={settingsStyles.previewStickyCol}>
                        <FooterSocialLivePreview
                            siteName={configData?.site_name || "LifeHub"}
                            lightLogoUrl={resolveSettingAssetPreview(configData?.logo_url, bucketPath)}
                            darkLogoUrl={resolveSettingAssetPreview(configData?.dark_logo_url, bucketPath)}
                            footerDescription={watched.footer_description}
                            copyrightText={watched.copyright_text}
                            socialUrls={watched}
                            contact={{
                                support_email: configData?.support_email,
                                contact_email: configData?.contact_email,
                                contact_phone: serverVars.contact_phone,
                                contact_address: serverVars.contact_address,
                                contact_city: serverVars.contact_city,
                                business_hours: serverVars.business_hours,
                            }}
                            lightPalette={configData?.theme_config?.light || {}}
                            darkPalette={configData?.theme_config?.dark || {}}
                        />
                    </div>
                </form>
            </FormProvider>
        </SettingsSectionShell>
    );
}
