"use client";

import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FiSave, FiSearch } from "react-icons/fi";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import FormSelect from "@/components/common/forms/FormSelect";
import FormTextarea from "@/components/common/forms/FormTextarea";
import FormCheckbox from "@/components/common/forms/FormCheckbox";
import {
    SeoLivePreview,
    SettingsAssetField,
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

const seoSchema = z.object({
    meta_title: projectVariablesSchema.shape.meta_title,
    meta_title_template: projectVariablesSchema.shape.meta_title_template,
    meta_description: projectVariablesSchema.shape.meta_description,
    meta_keywords: projectVariablesSchema.shape.meta_keywords,
    meta_author: projectVariablesSchema.shape.meta_author,
    canonical_base_url: projectVariablesSchema.shape.canonical_base_url,
    robots_index: projectVariablesSchema.shape.robots_index,
    robots_follow: projectVariablesSchema.shape.robots_follow,
    og_title: projectVariablesSchema.shape.og_title,
    og_description: projectVariablesSchema.shape.og_description,
    og_image_url: projectVariablesSchema.shape.og_image_url,
    og_type: projectVariablesSchema.shape.og_type,
    og_locale: projectVariablesSchema.shape.og_locale,
    og_site_name: projectVariablesSchema.shape.og_site_name,
    twitter_card: projectVariablesSchema.shape.twitter_card,
    twitter_site: projectVariablesSchema.shape.twitter_site,
    twitter_creator: projectVariablesSchema.shape.twitter_creator,
    google_site_verification: projectVariablesSchema.shape.google_site_verification,
    google_analytics_id: projectVariablesSchema.shape.google_analytics_id,
});

const OG_TYPE_OPTIONS = [
    { value: "website", label: "website" },
    { value: "article", label: "article" },
    { value: "profile", label: "profile" },
];

const TWITTER_CARD_OPTIONS = [
    { value: "summary_large_image", label: "summary_large_image (Large Banner)" },
    { value: "summary", label: "summary (Square Thumbnail)" },
];

const OG_ASPECT_OPTIONS = [
    { label: "1200×630 (OG)", value: 1200 / 630 },
    { label: "16:9", value: 16 / 9 },
    { label: "1:1 (Summary)", value: 1 },
];

export default function SeoSettingsPage() {
    const [pendingOg, setPendingOg] = useState(null);
    const pendingOgRef = useRef(null);
    pendingOgRef.current = pendingOg;

    useEffect(() => {
        return () => {
            if (pendingOgRef.current?.previewUrl?.startsWith("blob:")) {
                URL.revokeObjectURL(pendingOgRef.current.previewUrl);
            }
        };
    }, []);

    const handleOgFileChange = (file, previewUrl) => {
        setPendingOg((prev) => {
            if (prev?.previewUrl?.startsWith("blob:") && prev.previewUrl !== previewUrl) {
                URL.revokeObjectURL(prev.previewUrl);
            }
            return file ? { file, previewUrl } : null;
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
        resolver: zodResolver(seoSchema),
        mode: "onChange",
        reValidateMode: "onChange",
        defaultValues: {
            meta_title: DEF_VARS.meta_title,
            meta_title_template: DEF_VARS.meta_title_template,
            meta_description: DEF_VARS.meta_description,
            meta_keywords: DEF_VARS.meta_keywords,
            meta_author: DEF_VARS.meta_author,
            canonical_base_url: "",
            robots_index: true,
            robots_follow: true,
            og_title: DEF_VARS.og_title,
            og_description: DEF_VARS.og_description,
            og_image_url: DEF_VARS.og_image_url,
            og_type: "website",
            og_locale: "en_IN",
            og_site_name: "LifeHub",
            twitter_card: "summary_large_image",
            twitter_site: "",
            twitter_creator: "",
            google_site_verification: "",
            google_analytics_id: "",
        },
    });

    useEffect(() => {
        if (!configData) return;
        const v = (key, fallback = "") =>
            serverVars[key] !== undefined && serverVars[key] !== null ? serverVars[key] : fallback;
        methods.reset({
            meta_title: v("meta_title", DEF_VARS.meta_title),
            meta_title_template: v("meta_title_template", DEF_VARS.meta_title_template),
            meta_description: v("meta_description", DEF_VARS.meta_description),
            meta_keywords: v("meta_keywords", DEF_VARS.meta_keywords),
            meta_author: v("meta_author", DEF_VARS.meta_author),
            canonical_base_url: v("canonical_base_url", ""),
            robots_index: v("robots_index", true) !== false,
            robots_follow: v("robots_follow", true) !== false,
            og_title: v("og_title", DEF_VARS.og_title),
            og_description: v("og_description", DEF_VARS.og_description),
            og_image_url: v("og_image_url", DEF_VARS.og_image_url),
            og_type: v("og_type", "website") || "website",
            og_locale: v("og_locale", "en_IN"),
            og_site_name: v("og_site_name", "LifeHub"),
            twitter_card: v("twitter_card", "summary_large_image") || "summary_large_image",
            twitter_site: v("twitter_site", ""),
            twitter_creator: v("twitter_creator", ""),
            google_site_verification: v("google_site_verification", ""),
            google_analytics_id: v("google_analytics_id", ""),
        });
    }, [configData, serverVars, methods]);

    const watched = methods.watch();
    const bucketPath = configData?.common_bucket_path || "";

    const onSubmit = async (formData) => {
        const variables = {
            meta_title: formData.meta_title || "",
            meta_title_template: formData.meta_title_template || "",
            meta_description: formData.meta_description || "",
            meta_keywords: formData.meta_keywords || "",
            meta_author: formData.meta_author || "",
            canonical_base_url: (formData.canonical_base_url || "").trim().replace(/\/+$/, ""),
            robots_index: !!formData.robots_index,
            robots_follow: !!formData.robots_follow,
            og_title: formData.og_title || "",
            og_description: formData.og_description || "",
            og_image_url: (formData.og_image_url || "").trim(),
            og_type: formData.og_type || "website",
            og_locale: formData.og_locale || "en_IN",
            og_site_name: formData.og_site_name || "",
            twitter_card: formData.twitter_card || "summary_large_image",
            twitter_site: formData.twitter_site || "",
            twitter_creator: formData.twitter_creator || "",
            google_site_verification: formData.google_site_verification || "",
            google_analytics_id: (formData.google_analytics_id || "").trim(),
        };

        let payload;
        if (pendingOg?.file) {
            const fd = new FormData();
            fd.append("variables", JSON.stringify(variables));
            fd.append("og_image_file", pendingOg.file);
            payload = fd;
        } else {
            payload = { variables };
        }

        const ok = await saveSection(payload, "SEO, Meta & Open Graph settings saved and synced.");
        if (ok && pendingOg) {
            handleOgFileChange(null, "");
        }
    };

    if (pvLoading && !configData) return <Loader text="Loading SEO & Open Graph settings..." />;
    if (pvError && !configData) {
        return (
            <ErrorState
                message={extractErrorMessage(pvError, "Unable to fetch SEO settings.")}
                errorType="error"
                onRetry={() => refetchPv()}
                retryMsg="Refresh"
            />
        );
    }

    return (
        <SettingsSectionShell
            icon={FiSearch}
            title="SEO, Meta & Open Graph"
            subtitle="Configure search engine metadata, robots directives, Open Graph banner (upload with 1200×630 cropper or URL), and X/Twitter cards with live preview."
            configData={configData}
            isRefreshing={isRefreshingCache}
            onRefreshCache={handleRefreshPublicCache}
            lastWebhookStatus={lastWebhookStatus}
        >
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)} className={settingsStyles.previewTwoColLayout}>
                    <div className="space-y-4">
                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>Core Meta Tags &amp; Crawlers</h2>
                            <div className={settingsStyles.formGridTwo}>
                                <FormInput name="meta_title" label="Default SEO Title" placeholder="LifeHub — Explore India, Locations & Portfolios" />
                                <FormInput name="meta_title_template" label="Title Template" placeholder="%s | LifeHub" description="Use %s where sub-page title appears" />
                            </div>
                            <FormTextarea name="meta_description" label="Meta Description" rows={2} placeholder="Recommended 120–160 characters" />
                            <div className={settingsStyles.formGridTwo}>
                                <FormInput name="meta_keywords" label="Meta Keywords (Comma-separated)" placeholder="travel spots, pincode finder, portfolio builder" />
                                <FormInput name="meta_author" label="Meta Author / Publisher" placeholder="LifeHub" />
                            </div>
                            <FormInput name="canonical_base_url" label="Canonical Site Base URL" placeholder="https://lifehub-teal.vercel.app" description="Resolves metadataBase, Open Graph URLs & canonical links" />
                            <div className={settingsStyles.formGridTwo}>
                                <FormCheckbox name="robots_index" label="Allow Search Engines to Index Pages (robots: index)" />
                                <FormCheckbox name="robots_follow" label="Allow Search Engines to Follow Links (robots: follow)" />
                            </div>
                        </div>

                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>Open Graph (WhatsApp / LinkedIn / Facebook)</h2>
                            <div className={settingsStyles.formGridTwo}>
                                <FormInput name="og_title" label="OG Title" placeholder="LifeHub — Explore India" />
                                <FormInput name="og_site_name" label="OG Site Name" placeholder="LifeHub" />
                            </div>
                            <FormTextarea name="og_description" label="OG Description" rows={2} placeholder="Description displayed in rich social cards" />
                            <SettingsAssetField
                                name="og_image_url"
                                label="Open Graph Banner Image (1200×630)"
                                assetType="og_image"
                                bucketPath={bucketPath}
                                aspectRatio={1200 / 630}
                                aspectOptions={OG_ASPECT_OPTIONS}
                                cropTitle="Crop Open Graph Share Image"
                                previewSurface="og"
                                widePreview
                                placeholder="$bucket_path/branding/og-cover.jpg"
                                description="Upload & crop to 1200×630 (uploads in one request when you click Save) or enter a manual URL"
                                pendingFile={pendingOg?.file || null}
                                pendingPreviewUrl={pendingOg?.previewUrl || ""}
                                onPendingFileChange={handleOgFileChange}
                                disabled={isSaving}
                            />
                            <div className={settingsStyles.formGridTwo}>
                                <FormSelect name="og_type" label="OG Type" options={OG_TYPE_OPTIONS} emptyOption={false} />
                                <FormInput name="og_locale" label="OG Locale" placeholder="en_IN" />
                            </div>
                        </div>

                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>X / Twitter Cards &amp; Verification</h2>
                            <div className={settingsStyles.formGridThree}>
                                <FormSelect name="twitter_card" label="Twitter Card Type" options={TWITTER_CARD_OPTIONS} emptyOption={false} />
                                <FormInput name="twitter_site" label="Twitter Site Handle" placeholder="@lifehub" />
                                <FormInput name="twitter_creator" label="Twitter Creator Handle" placeholder="@lifehub" />
                            </div>
                            <div className={settingsStyles.formGridTwo}>
                                <FormInput name="google_site_verification" label="Google Site Verification Token" placeholder="Search Console meta token" />
                                <FormInput name="google_analytics_id" label="Google Analytics / GTM ID" placeholder="G-XXXXXXXXXX or GTM-XXXXXXX" />
                            </div>

                            <div className={settingsStyles.cardFooterRow}>
                                <span className={settingsStyles.sectionHint}>
                                    All metadata renders server-side via generateMetadata() with zero client API calls.
                                </span>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    icon={<FiSave />}
                                    isLoading={isSaving}
                                    loadingText="Saving..."
                                >
                                    Save SEO &amp; OG Settings
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className={settingsStyles.previewStickyCol}>
                        <SeoLivePreview
                            siteName={configData?.site_name || "LifeHub"}
                            faviconUrl={resolveSettingAssetPreview(configData?.favicon_url, bucketPath)}
                            metaTitle={watched.meta_title}
                            metaTitleTemplate={watched.meta_title_template}
                            metaDescription={watched.meta_description}
                            canonicalUrl={watched.canonical_base_url}
                            robotsIndex={watched.robots_index}
                            robotsFollow={watched.robots_follow}
                            ogTitle={watched.og_title}
                            ogDescription={watched.og_description}
                            ogImageUrl={
                                pendingOg?.previewUrl ||
                                resolveSettingAssetPreview(watched.og_image_url, bucketPath)
                            }
                            ogSiteName={watched.og_site_name}
                            twitterCard={watched.twitter_card}
                            twitterSite={watched.twitter_site}
                        />
                    </div>
                </form>
            </FormProvider>
        </SettingsSectionShell>
    );
}
