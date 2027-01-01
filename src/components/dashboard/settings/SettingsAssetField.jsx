"use client";

import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { FiImage, FiLink, FiTrash2, FiUploadCloud } from "react-icons/fi";
import SquareImageUpload from "@/components/common/SquareImageUpload";
import FormInput from "@/components/common/forms/FormInput";
import Button from "@/components/common/buttons/Button";
import { resolveSpotImagePreviewUrl } from "@/utils/spotImageUrl";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

function resolveAssetUrl(rawUrl, bucketPath) {
    const trimmed = (rawUrl || "").trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
    return resolveSpotImagePreviewUrl(trimmed, bucketPath);
}

/**
 * Reusable Branding / SEO image field supporting:
 *   1. Upload & Crop (full-width drag-and-drop dropzone, staged locally until Save)
 *   2. Manual URL / /local/path / $bucket_path/... entry
 * with surface-labeled preview stage and aligned footer metadata bar.
 */
export default function SettingsAssetField({
    name,
    label,
    assetType = "logo",
    bucketPath = "",
    description = "Upload & crop or enter an http(s)://, /local/path, or $bucket_path/... URL",
    placeholder = "$bucket_path/branding/logo.png",
    aspectRatio = 3,
    aspectOptions = null,
    previewSurface = "light",
    cropTitle = "Crop Image",
    accept = "image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,image/gif",
    widePreview = false,
    pendingFile = null,
    pendingPreviewUrl = "",
    onPendingFileChange,
    disabled = false,
}) {
    const { watch, setValue } = useFormContext();
    const [mode, setMode] = useState("upload");
    const [imgError, setImgError] = useState(false);

    const currentValue = watch(name) || "";
    const resolvedUrl = resolveAssetUrl(currentValue, bucketPath);
    const displayUrl = pendingPreviewUrl || resolvedUrl;

    useEffect(() => {
        setImgError(false);
    }, [displayUrl]);

    const handleImageSelect = (file, previewBlobUrl) => {
        setImgError(false);
        if (onPendingFileChange) {
            onPendingFileChange(file, previewBlobUrl || "");
        }
    };

    const handleModeSwitch = (nextMode) => {
        setMode(nextMode);
        if (nextMode === "url" && pendingFile && onPendingFileChange) {
            onPendingFileChange(null, "");
        }
    };

    const handleClear = () => {
        setImgError(false);
        if (onPendingFileChange) {
            onPendingFileChange(null, "");
        }
        setValue(name, "", { shouldValidate: true, shouldDirty: true });
    };

    const stageClass = [
        settingsStyles.assetPreviewStage,
        previewSurface === "dark" ? settingsStyles.assetPreviewStageDark : "",
        previewSurface === "light" ? settingsStyles.assetPreviewStageLight : "",
        previewSurface === "og" ? settingsStyles.assetPreviewStageOg : "",
    ]
        .filter(Boolean)
        .join(" ");

    const stageBadgeLabel =
        previewSurface === "og"
            ? "1200×630"
            : previewSurface === "dark"
            ? "Dark BG"
            : "Light BG";

    const dropzoneHelper =
        assetType === "favicon"
            ? "PNG, ICO, SVG, JPG • Square 1:1 • Max 5 MB"
            : assetType === "og_image"
            ? "PNG, JPG, WebP • 1200×630 recommended • Max 5 MB"
            : "PNG, WebP, SVG, JPG • Transparent recommended • Max 5 MB";

    const resolvedDisplayText =
        currentValue.includes("$bucket_path") && resolvedUrl
            ? `Resolved: ${resolvedUrl}`
            : currentValue;

    return (
        <div className={settingsStyles.assetFieldCard}>
            <div className={settingsStyles.assetFieldHeader}>
                <div className={settingsStyles.assetFieldHeaderText}>
                    <h4 className={settingsStyles.assetFieldLabel}>{label}</h4>
                    <p className={settingsStyles.sectionHint}>{description}</p>
                </div>

                <div className={settingsStyles.modeTabs} role="tablist" aria-label={`${label} input mode`}>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "upload"}
                        onClick={() => handleModeSwitch("upload")}
                        className={`${settingsStyles.modeTab} ${
                            mode === "upload" ? settingsStyles.modeTabActive : ""
                        }`}
                    >
                        <FiUploadCloud size={12} />
                        <span>Upload &amp; Crop</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "url"}
                        onClick={() => handleModeSwitch("url")}
                        className={`${settingsStyles.modeTab} ${
                            mode === "url" ? settingsStyles.modeTabActive : ""
                        }`}
                    >
                        <FiLink size={12} />
                        <span>Manual URL</span>
                    </button>
                </div>
            </div>

            <div
                className={`${settingsStyles.assetFieldBody} ${
                    widePreview ? settingsStyles.assetFieldBodyWide : ""
                }`}
            >
                <div className={settingsStyles.assetFieldControls}>
                    {mode === "upload" ? (
                        <SquareImageUpload
                            layout="dropzone"
                            onImageSelect={handleImageSelect}
                            onRemove={handleClear}
                            previewUrl=""
                            loading={false}
                            disabled={disabled}
                            maxSizeMB={5}
                            accept={accept}
                            enableCrop
                            aspectRatio={aspectRatio}
                            aspectOptions={aspectOptions}
                            cropTitle={cropTitle}
                            outputFormat="auto"
                            label={pendingFile ? "Replace staged image" : "Drop image here or click to browse"}
                            helperText={dropzoneHelper}
                            buttonText={pendingFile ? "Replace" : "Choose File"}
                        />
                    ) : (
                        <FormInput
                            name={name}
                            label="Image URL or $bucket_path"
                            placeholder={placeholder}
                            description="Supports https://, /images/..., or $bucket_path/..."
                        />
                    )}
                </div>

                <div className={stageClass}>
                    <span className={settingsStyles.assetStageBadge}>{stageBadgeLabel}</span>
                    {displayUrl && !imgError ? (
                        assetType === "favicon" ? (
                            <div className={settingsStyles.assetFaviconFrame}>
                                <img
                                    src={displayUrl}
                                    alt={`${label} preview`}
                                    className={settingsStyles.assetPreviewStageImgFavicon}
                                    onError={() => setImgError(true)}
                                />
                            </div>
                        ) : (
                            <img
                                src={displayUrl}
                                alt={`${label} preview`}
                                className={
                                    previewSurface === "og"
                                        ? settingsStyles.assetPreviewStageImgOg
                                        : settingsStyles.assetPreviewStageImg
                                }
                                onError={() => setImgError(true)}
                            />
                        )
                    ) : (
                        <>
                            <FiImage size={18} />
                            <span className={settingsStyles.assetPreviewStageCaption}>
                                {imgError ? "Failed to load" : "No image"}
                            </span>
                        </>
                    )}
                </div>
            </div>

            {(pendingFile || currentValue) && (
                <div className={settingsStyles.assetFooterRow}>
                    <div className={settingsStyles.assetFooterMeta}>
                        {pendingFile ? (
                            <span className={`${settingsStyles.pvStatusChip} ${settingsStyles.pvStatusWarning}`}>
                                Staged: {pendingFile.name} — uploads on Save
                            </span>
                        ) : (
                            <span className={settingsStyles.assetResolvedNote} title={resolvedUrl || currentValue}>
                                {resolvedDisplayText}
                            </span>
                        )}
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        icon={<FiTrash2 size={12} />}
                        onClick={handleClear}
                        disabled={disabled}
                    >
                        Clear
                    </Button>
                </div>
            )}
        </div>
    );
}
