"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { resolveSnackbarSettings } from "@/lib/snackbarConfig";

const SnackbarContext = createContext();

export const SnackbarProvider = ({ children }) => {
    const { publicVariables } = useSiteSettings();
    const globalSettings = useMemo(
        () => resolveSnackbarSettings(publicVariables),
        [publicVariables]
    );

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        type: "info",
        duration: null,
        overrideConfig: null,
        triggerId: 0,
    });

    const showSnackbar = useCallback((message, type = "info", duration, overrideConfig = null) => {
        setSnackbar((prev) => ({
            open: true,
            message,
            type,
            duration: duration ?? null,
            overrideConfig: overrideConfig || null,
            triggerId: prev.triggerId + 1,
        }));
    }, []);

    const closeSnackbar = useCallback(() => {
        setSnackbar((prev) => ({ ...prev, open: false }));
    }, []);

    const effectiveDuration = useMemo(() => {
        const overrideDur = snackbar.overrideConfig?.durationMs;
        if (overrideDur !== undefined && overrideDur !== null) {
            return overrideDur;
        }
        if (globalSettings.forceGlobalDuration || snackbar.duration == null) {
            return globalSettings.durationMs;
        }
        return snackbar.duration;
    }, [globalSettings.durationMs, globalSettings.forceGlobalDuration, snackbar.duration, snackbar.overrideConfig]);

    const effectiveConfig = useMemo(
        () =>
            snackbar.overrideConfig
                ? { ...globalSettings, ...snackbar.overrideConfig }
                : globalSettings,
        [globalSettings, snackbar.overrideConfig]
    );

    const value = useMemo(
        () => ({
            snackbar: {
                ...snackbar,
                duration: effectiveDuration,
                config: effectiveConfig,
            },
            snackbarSettings: globalSettings,
            showSnackbar,
            closeSnackbar,
        }),
        [snackbar, effectiveDuration, effectiveConfig, globalSettings, showSnackbar, closeSnackbar]
    );

    return (
        <SnackbarContext.Provider value={value}>
            {children}
        </SnackbarContext.Provider>
    );
};

export const useSnackbar = () => {
    const ctx = useContext(SnackbarContext);
    if (!ctx) throw new Error("useSnackbar must be used within SnackbarProvider");
    return ctx;
};
