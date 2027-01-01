'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FiX, FiCheckCircle, FiAlertCircle, FiInfo } from 'react-icons/fi';
import {
    buildSnackbarCssVars,
    DEFAULT_SNACKBAR_SETTINGS,
} from '@/lib/snackbarConfig';
import styles from '@/styles/common/Snackbar.module.css';

const EXIT_ANIMATION_MS = 300;
const TICK_MS = 100;

const Snackbar = ({
    open,
    message,
    type = 'info', // success | warning | info | error
    onClose,
    duration,
    position, // optional override; falls back to config.position
    config = null,
    triggerId = 0,
}) => {
    const effectiveConfig = useMemo(() => {
        const merged = {
            ...DEFAULT_SNACKBAR_SETTINGS,
            ...(config || {}),
        };
        if (position) {
            merged.position = position;
        }
        return merged;
    }, [config, position]);

    const effectiveDuration = Math.max(
        500,
        Number(duration ?? effectiveConfig.durationMs ?? DEFAULT_SNACKBAR_SETTINGS.durationMs)
    );
    const totalSeconds = effectiveDuration / 1000;

    const [timeLeftMs, setTimeLeftMs] = useState(effectiveDuration);
    const [isExiting, setIsExiting] = useState(false);

    const isPausedRef = useRef(false);
    const isClosingRef = useRef(false);
    const remainingRef = useRef(effectiveDuration);
    const intervalRef = useRef(null);
    const exitTimerRef = useRef(null);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    const clearTimers = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        if (exitTimerRef.current) {
            clearTimeout(exitTimerRef.current);
            exitTimerRef.current = null;
        }
    }, []);

    const handleClose = useCallback(() => {
        if (isClosingRef.current) return;
        isClosingRef.current = true;
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        setIsExiting(true);
        exitTimerRef.current = setTimeout(() => {
            exitTimerRef.current = null;
            isClosingRef.current = false;
            setIsExiting(false);
            onCloseRef.current?.();
        }, EXIT_ANIMATION_MS);
    }, []);

    useEffect(() => {
        clearTimers();
        if (!open) {
            isClosingRef.current = false;
            isPausedRef.current = false;
            setIsExiting(false);
            return;
        }

        isClosingRef.current = false;
        isPausedRef.current = false;
        setIsExiting(false);
        remainingRef.current = effectiveDuration;
        setTimeLeftMs(effectiveDuration);

        intervalRef.current = setInterval(() => {
            if (isPausedRef.current || isClosingRef.current) return;
            remainingRef.current = Math.max(0, remainingRef.current - TICK_MS);
            setTimeLeftMs(remainingRef.current);
            if (remainingRef.current <= 0) {
                handleClose();
            }
        }, TICK_MS);

        return clearTimers;
    }, [open, effectiveDuration, message, triggerId, handleClose, clearTimers]);

    const handleMouseEnter = () => {
        if (effectiveConfig.pauseOnHover) {
            isPausedRef.current = true;
        }
    };

    const handleMouseLeave = () => {
        if (effectiveConfig.pauseOnHover) {
            isPausedRef.current = false;
        }
    };

    const getIcon = () => {
        switch (type) {
            case 'success':
                return <FiCheckCircle className={styles.icon} />;
            case 'error':
            case 'warning':
                return <FiAlertCircle className={styles.icon} />;
            default:
                return <FiInfo className={styles.icon} />;
        }
    };

    if (!open && !isExiting) return null;

    const progressWidth = Math.max(0, Math.min(100, (timeLeftMs / effectiveDuration) * 100));
    const cssVars = buildSnackbarCssVars(effectiveConfig);
    const activePosition = effectiveConfig.position || 'top-center';

    return (
        <div
            className={`${styles.snackbarWrapper} ${styles[activePosition] || styles['top-center']} ${
                isExiting ? styles.exiting : ''
            }`}
            style={cssVars}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            role="status"
            aria-live="polite"
        >
            <div className={`${styles.snackbar} ${styles[type] || styles.info}`}>
                {effectiveConfig.showLeftStrip && <div className={styles.leftStrip} />}

                <div className={styles.snackbarContent}>
                    {effectiveConfig.showIcon && (
                        <div className={styles.iconWrapper}>{getIcon()}</div>
                    )}

                    <div className={styles.messageContainer}>
                        <div className={styles.message}>{message}</div>
                        {effectiveConfig.showCountdown && (
                            <div className={styles.timeRemaining}>
                                Closing in {Math.ceil(Math.max(0, timeLeftMs / 1000 || 0))}s...
                            </div>
                        )}
                    </div>

                    {effectiveConfig.showCloseButton && (
                        <button
                            type="button"
                            onClick={handleClose}
                            className={styles.closeButton}
                            aria-label="Dismiss notification"
                        >
                            <FiX />
                        </button>
                    )}
                </div>

                {effectiveConfig.showProgressBar && (
                    <div className={styles.bottomProgress}>
                        <div
                            className={styles.progressBar}
                            style={{ width: `${progressWidth}%` }}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default Snackbar;
