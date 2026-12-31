"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Button from "@/components/common/buttons/Button";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";
import tableStyles from "@/styles/common/TableStyles.module.css";
import { formatBytes } from "@/utils/storage.utils";
import {
    FiAlertCircle,
    FiCheck,
    FiCheckCircle,
    FiClock,
    FiLoader,
    FiRefreshCw,
    FiUploadCloud,
    FiX,
} from "react-icons/fi";

function formatDurationSeconds(sec) {
    const s = Math.max(0, Math.round(Number(sec || 0)));
    if (s < 60) return `${s}s`;
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    if (mins < 60) return `${mins}m ${rem}s`;
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ${mins % 60}m`;
}

function formatClockTimer(sec) {
    const s = Math.max(0, Math.floor(Number(sec || 0)));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const mm = String(mins).padStart(2, "0");
    const ss = String(secs).padStart(2, "0");
    if (hrs > 0) {
        return `${String(hrs).padStart(2, "0")}:${mm}:${ss}`;
    }
    return `${mm}:${ss}`;
}

function formatTimeWithSeconds(timestampMs) {
    if (!timestampMs || !Number.isFinite(timestampMs)) return "—";
    const date = new Date(timestampMs);
    if (Number.isNaN(date.getTime())) return "—";
    const hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    const period = hours >= 12 ? "PM" : "AM";
    const hour12 = String(hours % 12 || 12).padStart(2, "0");
    return `${hour12}:${minutes}:${seconds} ${period}`;
}

const RESTORE_PHASES = [
    { key: "validating", label: "Validate" },
    { key: "migrating", label: "Migrate Schema" },
    { key: "truncating", label: "Prepare Target" },
    { key: "restoring", label: "Restore Tables" },
    { key: "sequences", label: "Reset Sequences" },
    { key: "completed", label: "Completed" },
];

const CLONE_PHASES = [
    { key: "exporting", label: "Export Source" },
    { key: "migrating", label: "Migrate Schema" },
    { key: "truncating", label: "Prepare Target" },
    { key: "restoring", label: "Restore Tables" },
    { key: "sequences", label: "Reset Sequences" },
    { key: "completed", label: "Completed" },
];

export default function DatabaseRestoreProgressCard({
    uploadState,
    job,
    sessionStartedAt = null,
    onDismiss,
    pollIntervalSeconds = 10,
    onRefreshStatus,
    isRefreshingStatus = false,
    settingsHref,
}) {
    const [nowMs, setNowMs] = useState(() => Date.now());
    const [jobAnchor, setJobAnchor] = useState({
        id: null,
        startedAtMs: null,
        endedAtMs: null,
    });

    const isTimerRunning = Boolean(uploadState) || job?.status === "PENDING";

    useEffect(() => {
        if (!isTimerRunning) return undefined;
        setNowMs(Date.now());
        const timerId = setInterval(() => setNowMs(Date.now()), 1000);
        return () => clearInterval(timerId);
    }, [isTimerRunning]);

    useEffect(() => {
        if (!job?.dbbackup_id) {
            setJobAnchor((prev) => (prev.id ? { id: null, startedAtMs: null, endedAtMs: null } : prev));
            return;
        }

        const serverElapsedMs = Number(
            job.details?.progress?.elapsed_ms ?? job.details?.duration_ms ?? 0
        );
        const parsedCreatedMs = Date.parse(job.created_at);
        const parsedUpdatedMs = Date.parse(job.updated_at);
        const fallbackStartMs = Number.isFinite(parsedCreatedMs) ? parsedCreatedMs : Date.now();
        const isTerminal = job.status === "COMPLETED" || job.status === "FAILED";

        setJobAnchor((prev) => {
            if (prev.id !== job.dbbackup_id) {
                const startMs =
                    sessionStartedAt ||
                    (serverElapsedMs > 0 ? Date.now() - serverElapsedMs : fallbackStartMs);
                const endMs = isTerminal
                    ? sessionStartedAt
                        ? Date.now()
                        : Number.isFinite(parsedUpdatedMs)
                        ? parsedUpdatedMs
                        : Date.now()
                    : null;
                return {
                    id: job.dbbackup_id,
                    startedAtMs: startMs,
                    endedAtMs: endMs,
                };
            }

            if (job.status === "PENDING") {
                if (!sessionStartedAt && serverElapsedMs > 0 && prev.startedAtMs) {
                    const drift = Math.abs(Date.now() - prev.startedAtMs - serverElapsedMs);
                    if (drift > 3000) {
                        return { ...prev, startedAtMs: Date.now() - serverElapsedMs, endedAtMs: null };
                    }
                }
                if (prev.endedAtMs !== null) {
                    return { ...prev, endedAtMs: null };
                }
                return prev;
            }

            if (isTerminal && prev.endedAtMs === null) {
                const endMs = sessionStartedAt
                    ? Date.now()
                    : Number.isFinite(parsedUpdatedMs)
                    ? parsedUpdatedMs
                    : Date.now();
                return { ...prev, endedAtMs: endMs };
            }

            return prev;
        });
    }, [job, sessionStartedAt]);

    if (!uploadState && !job) return null;

    // Phase A: Browser -> Django ZIP upload progress
    if (uploadState) {
        const pct = Math.max(0, Math.min(100, Number(uploadState.percent || 0)));
        const uploadStartMs = uploadState.startedAt || sessionStartedAt || nowMs;
        const uploadElapsedSec = Math.max(0, Math.floor((nowMs - uploadStartMs) / 1000));
        return (
            <div className={settingsStyles.progressCard}>
                <div className={settingsStyles.progressTopRow}>
                    <div className={settingsStyles.actionRow}>
                        <FiUploadCloud size={20} style={{ color: "var(--primary)" }} />
                        <div>
                            <h3 className={settingsStyles.panelTitle} style={{ fontSize: "var(--text-base)" }}>
                                Uploading Database Backup to Server
                            </h3>
                            <p className={settingsStyles.sectionHint}>
                                {uploadState.fileName || "database_backup"} • Transferring before starting target restore
                            </p>
                        </div>
                    </div>
                    <div className={settingsStyles.actionRow}>
                        <span className={`${settingsStyles.timerBadge} ${settingsStyles.timerBadgeActive}`}>
                            <FiClock size={12} />
                            {formatClockTimer(uploadElapsedSec)} ({uploadElapsedSec}s)
                        </span>
                        <span className={settingsStyles.progressPercent}>{pct}%</span>
                    </div>
                </div>

                <div className={settingsStyles.progressBarTrack}>
                    <div
                        className={settingsStyles.progressBarFill}
                        style={{ width: `${pct}%` }}
                    />
                </div>

                <div className={settingsStyles.telemetryGrid}>
                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Uploaded</div>
                        <div className={settingsStyles.telemetryValue}>
                            {formatBytes(uploadState.loaded)} / {formatBytes(uploadState.total)}
                        </div>
                    </div>
                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Stage</div>
                        <div className={settingsStyles.telemetryValue}>
                            {pct >= 100 ? "Validating backup & target DB..." : "Uploading backup file"}
                        </div>
                    </div>
                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Live Timer (Start → End)</div>
                        <div className={settingsStyles.telemetryValue}>
                            {formatClockTimer(uploadElapsedSec)} ({uploadElapsedSec}s)
                        </div>
                        <div className={settingsStyles.sectionHint}>
                            {formatTimeWithSeconds(uploadStartMs)} → Running...
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Phase B: Background server restore / clone progress
    const progress = job.details?.progress || {};
    const status = job.status || "PENDING";
    const isCompleted = status === "COMPLETED";
    const isFailed = status === "FAILED";
    const isPending = status === "PENDING";

    const parsedCreatedMs = Date.parse(job.created_at);
    const parsedUpdatedMs = Date.parse(job.updated_at);
    const serverDurationMs = Number(progress.elapsed_ms ?? job.details?.duration_ms ?? 0);
    const activeStartMs =
        (jobAnchor.id === job.dbbackup_id && jobAnchor.startedAtMs) ||
        sessionStartedAt ||
        (serverDurationMs > 0 ? nowMs - serverDurationMs : Number.isFinite(parsedCreatedMs) ? parsedCreatedMs : nowMs);
    const finishedEndMs =
        (jobAnchor.id === job.dbbackup_id && jobAnchor.endedAtMs) ||
        (Number.isFinite(parsedUpdatedMs) ? parsedUpdatedMs : nowMs);

    const elapsedSeconds = isPending
        ? Math.max(0, Math.floor((nowMs - activeStartMs) / 1000))
        : sessionStartedAt && job.operation_type === "RESTORE"
        ? Math.max(Math.round(serverDurationMs / 1000), Math.round((finishedEndMs - activeStartMs) / 1000))
        : serverDurationMs > 0
        ? Math.max(0, Math.round(serverDurationMs / 1000))
        : Math.max(0, Math.round((finishedEndMs - activeStartMs) / 1000));

    const timerBadgeStateClass = isCompleted
        ? settingsStyles.timerBadgeDone
        : isFailed
        ? settingsStyles.timerBadgeFailed
        : settingsStyles.timerBadgeActive;

    const percent = isCompleted ? 100 : Math.max(0, Math.min(100, Number(progress.percent || 0)));
    const phases = job.operation_type === "CLONE" ? CLONE_PHASES : RESTORE_PHASES;
    const currentPhaseIdx = phases.findIndex((p) => p.key === progress.phase);

    const cardStateClass = isCompleted
        ? settingsStyles.progressCardSuccess
        : isFailed
        ? settingsStyles.progressCardDanger
        : "";

    const fillStateClass = isCompleted
        ? settingsStyles.progressBarFillSuccess
        : isFailed
        ? settingsStyles.progressBarFillDanger
        : "";

    return (
        <div className={`${settingsStyles.progressCard} ${cardStateClass}`}>
            <div className={settingsStyles.progressTopRow}>
                <div className={settingsStyles.actionRow}>
                    <span className={tableStyles.categoryBadge}>{job.operation_type}</span>
                    <span className={tableStyles.idBadge}>{job.dbbackup_id}</span>
                    <span
                        className={`${tableStyles.statusBadge} ${
                            isCompleted
                                ? tableStyles.statusActive
                                : isFailed
                                ? tableStyles.statusInactive
                                : tableStyles.statusWarning
                        }`}
                    >
                        {status}
                    </span>
                    <span className={settingsStyles.sectionHint}>
                        Target: {job.target_db_display || "—"}
                    </span>
                </div>

                <div className={settingsStyles.actionRow}>
                    <span className={`${settingsStyles.timerBadge} ${timerBadgeStateClass}`}>
                        <FiClock size={12} />
                        {formatClockTimer(elapsedSeconds)} ({elapsedSeconds}s{isPending ? "" : " total"})
                    </span>
                    <span
                        className={settingsStyles.progressPercent}
                        style={{
                            color: isCompleted
                                ? "var(--success)"
                                : isFailed
                                ? "var(--destructive)"
                                : "var(--primary)",
                        }}
                    >
                        {percent}%
                    </span>
                    {isPending && (
                        <span className={settingsStyles.sectionHint}>
                            Checking every {pollIntervalSeconds}s
                            {settingsHref && (
                                <>
                                    {" "}•{" "}
                                    <Link
                                        href={settingsHref}
                                        style={{ color: "var(--primary)", textDecoration: "underline" }}
                                    >
                                        Settings
                                    </Link>
                                </>
                            )}
                        </span>
                    )}
                    {isPending && onRefreshStatus && (
                        <Button
                            variant="outline"
                            size="sm"
                            icon={<FiRefreshCw />}
                            isLoading={isRefreshingStatus}
                            loadingText="Checking..."
                            onClick={onRefreshStatus}
                        >
                            Check Now
                        </Button>
                    )}
                    {!isPending && onDismiss && (
                        <Button
                            variant="outline"
                            size="sm"
                            icon={<FiX />}
                            onClick={onDismiss}
                        >
                            Dismiss
                        </Button>
                    )}
                </div>
            </div>

            {/* Phase Pipeline Pills */}
            <div className={settingsStyles.phaseRow}>
                {phases.map((p, idx) => {
                    const isDone = isCompleted || (currentPhaseIdx > idx && currentPhaseIdx !== -1);
                    const isActive = isPending && currentPhaseIdx === idx;
                    const pillClass = isFailed && isActive
                        ? settingsStyles.phasePillFailed
                        : isDone
                        ? settingsStyles.phasePillDone
                        : isActive
                        ? settingsStyles.phasePillActive
                        : "";

                    return (
                        <span key={p.key} className={`${settingsStyles.phasePill} ${pillClass}`}>
                            {isDone ? (
                                <FiCheck size={12} />
                            ) : isActive ? (
                                <FiLoader size={12} className="animate-spin" />
                            ) : null}
                            {p.label}
                        </span>
                    );
                })}
            </div>

            {/* Progress Bar */}
            <div>
                <div className={settingsStyles.progressBarTrack}>
                    <div
                        className={`${settingsStyles.progressBarFill} ${fillStateClass}`}
                        style={{ width: `${percent}%` }}
                    />
                </div>
                <p
                    className={settingsStyles.sectionHint}
                    style={{ marginTop: "6px", color: isFailed ? "var(--destructive)" : "var(--foreground)" }}
                >
                    {isCompleted && <FiCheckCircle style={{ display: "inline", marginRight: 6, color: "var(--success)" }} />}
                    {isFailed && <FiAlertCircle style={{ display: "inline", marginRight: 6, color: "var(--destructive)" }} />}
                    {isFailed ? job.error_message || progress.message : progress.message || progress.phase_label}
                </p>
            </div>

            {/* Live Telemetry Grid */}
            {progress.phase === "migrating" ? (
                <div className={settingsStyles.telemetryGrid}>
                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Total Tables</div>
                        <div className={settingsStyles.telemetryValue}>
                            {progress.schema_tables_total || progress.tables_total || "—"}
                        </div>
                    </div>

                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Migrated</div>
                        <div className={settingsStyles.telemetryValue} style={{ color: "var(--success)" }}>
                            {progress.schema_tables_done ?? 0}
                        </div>
                    </div>

                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Remaining</div>
                        <div className={settingsStyles.telemetryValue} style={{ color: "var(--primary)" }}>
                            {progress.schema_tables_remaining ?? 0}
                        </div>
                    </div>

                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Current Table</div>
                        <div className={settingsStyles.telemetryValue} title={progress.current_schema_table || ""}>
                            {progress.current_schema_table || "Finalizing indexes & foreign keys..."}
                        </div>
                    </div>

                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Live Timer (Start → End)</div>
                        <div className={settingsStyles.telemetryValue}>
                            {formatClockTimer(elapsedSeconds)} ({elapsedSeconds}s)
                        </div>
                        <div className={settingsStyles.sectionHint}>
                            {formatTimeWithSeconds(activeStartMs)} → {isPending ? "Running..." : formatTimeWithSeconds(finishedEndMs)}
                        </div>
                    </div>
                </div>
            ) : (
                <div className={settingsStyles.telemetryGrid}>
                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Tables Progress</div>
                        <div className={settingsStyles.telemetryValue}>
                            {progress.tables_done ?? job.total_tables ?? 0} / {progress.tables_total || job.total_tables || "—"}
                            {progress.tables_total > 0 && isPending && (
                                <span style={{ color: "var(--muted-foreground)", fontWeight: 400 }}>
                                    {" "}({Math.max(0, (progress.tables_total || 0) - (progress.tables_done || 0))} remaining)
                                </span>
                            )}
                        </div>
                    </div>

                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Rows Restored</div>
                        <div className={settingsStyles.telemetryValue}>
                            {Number(progress.rows_restored ?? job.total_rows ?? 0).toLocaleString()}
                            {progress.rows_total ? ` / ${Number(progress.rows_total).toLocaleString()}` : ""}
                        </div>
                    </div>

                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Current Table</div>
                        <div className={settingsStyles.telemetryValue} title={progress.current_table || ""}>
                            {progress.current_table
                                ? `${progress.current_table}${
                                      progress.current_table_bytes_total > 0
                                          ? ` (${formatBytes(progress.current_table_bytes_done)} / ${formatBytes(
                                                progress.current_table_bytes_total
                                            )})`
                                          : ""
                                  }`
                                : isCompleted
                                ? "All tables synced"
                                : "—"}
                        </div>
                    </div>

                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Transfer & ETA</div>
                        <div className={settingsStyles.telemetryValue}>
                            {isPending
                                ? progress.eta_seconds !== null && progress.eta_seconds !== undefined
                                    ? `${formatBytes(progress.speed_bytes_per_sec)}/s • ~${formatDurationSeconds(
                                          progress.eta_seconds
                                      )} left`
                                    : "Calculating speed..."
                                : isCompleted
                                ? "Completed"
                                : "Stopped"}
                        </div>
                    </div>

                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Live Timer (Start → End)</div>
                        <div className={settingsStyles.telemetryValue}>
                            {formatClockTimer(elapsedSeconds)} ({elapsedSeconds}s{isPending ? "" : " total"})
                        </div>
                        <div className={settingsStyles.sectionHint}>
                            {formatTimeWithSeconds(activeStartMs)} →{" "}
                            {isPending ? "Running..." : formatTimeWithSeconds(finishedEndMs)}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
