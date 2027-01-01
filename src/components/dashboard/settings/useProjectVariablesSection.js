"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    useGetProjectVariablesQuery,
    useRefreshPublicCacheMutation,
    useUpdateProjectVariablesMutation,
} from "@/services/api/dashboard/settings/settingsApi";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { useSnackbar } from "@/context/SnackbarContext";
import { extractErrorMessage } from "@/utils/errorHandler";
import { resolveSpotImagePreviewUrl } from "@/utils/spotImageUrl";

export function resolveSettingAssetPreview(rawUrl, bucketPath) {
    const trimmed = (rawUrl || "").trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
    return resolveSpotImagePreviewUrl(trimmed, bucketPath);
}

/**
 * Shared state + save/revalidate hook for all dedicated Project Variable setting modules
 * (Branding & Theme, SEO/Meta/OG, Footer & Social, Contact Us, and Public Variables).
 */
export function useProjectVariablesSection() {
    const router = useRouter();
    const { showSnackbar } = useSnackbar();
    const { applyBootstrapPreview } = useSiteSettings();
    const [lastWebhookStatus, setLastWebhookStatus] = useState(null);

    const {
        data: pvRes,
        error: pvError,
        isLoading: pvLoading,
        refetch: refetchPv,
    } = useGetProjectVariablesQuery();

    const [updateProjectVariables, { isLoading: isSaving }] =
        useUpdateProjectVariablesMutation();
    const [refreshPublicCache, { isLoading: isRefreshingCache }] =
        useRefreshPublicCacheMutation();

    const configData = pvRes?.data?.config;
    const serverVars = pvRes?.data?.variables || {};

    const saveSection = async (payload, successMsg = "Settings saved and public cache synced.") => {
        try {
            const res = await updateProjectVariables(payload).unwrap();
            const revalidation = res?.data?.public_revalidation || null;
            setLastWebhookStatus(revalidation);
            if (res?.data?.public_bootstrap) {
                applyBootstrapPreview(res.data.public_bootstrap);
            }
            router.refresh();
            showSnackbar(
                revalidation?.triggered && !revalidation?.ok
                    ? "Saved & snapshot synced, but frontend revalidation webhook failed."
                    : successMsg,
                revalidation?.triggered && !revalidation?.ok ? "warning" : "success",
                5500
            );
            refetchPv();
            return true;
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Failed to save settings"), "error", 6000);
            return false;
        }
    };

    const handleRefreshPublicCache = async () => {
        try {
            const res = await refreshPublicCache({ mode: "immediate" }).unwrap();
            const revalidation = res?.data?.public_revalidation || null;
            setLastWebhookStatus(revalidation);
            if (res?.data?.public_bootstrap) {
                applyBootstrapPreview(res.data.public_bootstrap);
            }
            router.refresh();
            showSnackbar(
                res?.message || "Public snapshot refreshed and frontend cache revalidated.",
                revalidation?.triggered && !revalidation?.ok ? "warning" : "success",
                5000
            );
            refetchPv();
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Failed to refresh public cache"), "error", 6000);
        }
    };

    return {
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
    };
}
