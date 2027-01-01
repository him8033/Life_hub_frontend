"use client";

import { useState } from "react";
import { FiAlertCircle, FiCheckCircle, FiInfo, FiPlay, FiX } from "react-icons/fi";
import Button from "@/components/common/buttons/Button";
import { buildSnackbarCssVars } from "@/lib/snackbarConfig";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

const SAMPLE_TOASTS = {
    success: {
        label: "Success",
        message: "Settings saved and SSR cache synced successfully.",
    },
    error: {
        label: "Error",
        message: "Unable to connect to the server. Please retry.",
    },
    warning: {
        label: "Warning",
        message: "Unsaved changes remain on this page.",
    },
    info: {
        label: "Info",
        message: "A fresh public snapshot is ready to preview.",
    },
};

function getToastToneVar(type) {
    switch (type) {
        case "success":
            return "var(--sb-success, var(--success))";
        case "error":
            return "var(--sb-error, var(--error))";
        case "warning":
            return "var(--sb-warning, var(--warning))";
        default:
            return "var(--sb-info, var(--primary))";
    }
}

function ToastIcon({ type }) {
    if (type === "success") return <FiCheckCircle size={17} />;
    if (type === "error" || type === "warning") return <FiAlertCircle size={17} />;
    return <FiInfo size={17} />;
}

/**
 * Interactive viewport sandbox mirroring the real global Snackbar component.
 * Lets admins switch toast type, inspect live position/size/timer/color/controls,
 * and trigger a real on-screen toast using the unsaved draft config.
 */
export default function SnackbarLivePreview({ config, onTestToast }) {
    const [activeType, setActiveType] = useState("success");
    const sample = SAMPLE_TOASTS[activeType] || SAMPLE_TOASTS.success;

    // Scale viewport offset cleanly inside the compact preview frame
    const scaledOffset = Math.max(8, Math.min(36, Math.round((config?.offsetPx || 24) * 0.6)));
    const cssVars = {
        ...buildSnackbarCssVars(config),
        "--sb-tone": getToastToneVar(activeType),
        "--sb-preview-offset": `${scaledOffset}px`,
    };
    const posClass =
        settingsStyles[`snackbarPreviewPos_${config?.position || "top-center"}`] ||
        settingsStyles["snackbarPreviewPos_top-center"];

    return (
        <div className={settingsStyles.panelCard}>
            <div className={settingsStyles.panelHeader}>
                <div>
                    <h3 className={settingsStyles.panelTitle}>Live Toast Preview</h3>
                    <p className={settingsStyles.sectionHint}>
                        Switch toast types or fire a real notification using your draft settings.
                    </p>
                </div>

                <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    icon={<FiPlay size={13} />}
                    onClick={() => onTestToast?.(activeType, sample.message)}
                >
                    Test Real Toast
                </Button>
            </div>

            <div className={settingsStyles.modeTabs} role="tablist" aria-label="Preview notification type">
                {Object.entries(SAMPLE_TOASTS).map(([key, meta]) => (
                    <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={activeType === key}
                        onClick={() => setActiveType(key)}
                        className={`${settingsStyles.modeTab} ${
                            activeType === key ? settingsStyles.modeTabActive : ""
                        }`}
                    >
                        {meta.label}
                    </button>
                ))}
            </div>

            <div className={settingsStyles.snackbarViewportMock}>
                <div className={settingsStyles.snackbarViewportBar}>
                    <span>Simulated Viewport</span>
                    <span className={settingsStyles.monoText}>{config?.position || "top-center"}</span>
                </div>

                <div className={settingsStyles.snackbarViewportCanvas}>
                    <div className={settingsStyles.snackbarMockWireframe} aria-hidden="true">
                        <div className={settingsStyles.snackbarWireLine} style={{ width: "42%" }} />
                        <div className={settingsStyles.snackbarWireLine} style={{ width: "78%" }} />
                        <div className={settingsStyles.snackbarWireLine} style={{ width: "64%" }} />
                        <div className={settingsStyles.snackbarWireLine} style={{ width: "86%", marginTop: "12px" }} />
                        <div className={settingsStyles.snackbarWireLine} style={{ width: "54%" }} />
                    </div>

                    <div className={`${settingsStyles.snackbarPreviewAnchor} ${posClass}`} style={cssVars}>
                        <div className={settingsStyles.snackbarPreviewToast}>
                            {config?.showLeftStrip && (
                                <div className={settingsStyles.snackbarPreviewLeftStrip} />
                            )}

                            <div className={settingsStyles.snackbarPreviewContent}>
                                {config?.showIcon && (
                                    <div className={settingsStyles.snackbarPreviewIcon}>
                                        <ToastIcon type={activeType} />
                                    </div>
                                )}

                                <div className={settingsStyles.snackbarPreviewTextWrap}>
                                    <div className={settingsStyles.snackbarPreviewMessage}>
                                        {sample.message}
                                    </div>
                                    {config?.showCountdown && (
                                        <div className={settingsStyles.snackbarPreviewCountdown}>
                                            Closing in {Math.max(1, Math.ceil((config?.durationMs || 5000) / 1000))}s...
                                        </div>
                                    )}
                                </div>

                                {config?.showCloseButton && (
                                    <div className={settingsStyles.snackbarPreviewClose} aria-hidden="true">
                                        <FiX size={13} />
                                    </div>
                                )}
                            </div>

                            {config?.showProgressBar && (
                                <div className={settingsStyles.snackbarPreviewProgressTrack}>
                                    <div className={settingsStyles.snackbarPreviewProgressBar} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className={settingsStyles.snackbarMetaStrip}>
                <div className={settingsStyles.telemetryBox}>
                    <div className={settingsStyles.telemetryLabel}>Width</div>
                    <div className={settingsStyles.telemetryValue}>
                        {config?.minWidth}–{config?.maxWidth} px
                    </div>
                </div>
                <div className={settingsStyles.telemetryBox}>
                    <div className={settingsStyles.telemetryLabel}>Min Height</div>
                    <div className={settingsStyles.telemetryValue}>{config?.minHeight} px</div>
                </div>
                <div className={settingsStyles.telemetryBox}>
                    <div className={settingsStyles.telemetryLabel}>Timer</div>
                    <div className={settingsStyles.telemetryValue}>
                        {((config?.durationMs || 5000) / 1000).toFixed(1)}s
                    </div>
                </div>
            </div>
        </div>
    );
}
