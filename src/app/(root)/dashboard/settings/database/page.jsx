"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    FiActivity,
    FiAlertCircle,
    FiArrowLeft,
    FiCheckCircle,
    FiChevronDown,
    FiChevronUp,
    FiCopy,
    FiDatabase,
    FiDownload,
    FiHardDrive,
    FiLayers,
    FiRefreshCw,
    FiServer,
    FiSettings,
    FiShield,
    FiUploadCloud,
} from "react-icons/fi";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import FormCheckbox from "@/components/common/forms/FormCheckbox";
import TableLayout from "@/components/common/table/TableLayout";
import {
    DatabaseBackupLogTable,
    DatabaseRestoreProgressCard,
    DatabaseTableInventoryTable,
} from "@/components/dashboard/settings";
import {
    downloadDatabaseBackupZip,
    uploadDatabaseRestoreZipWithProgress,
    useCloneDatabaseToTargetMutation,
    useGetDatabaseBackupJobStatusQuery,
    useGetDatabaseBackupLogsQuery,
    useGetDatabaseOverviewQuery,
    useGetGlobalSystemSettingsQuery,
    useTestTargetDatabaseMutation,
} from "@/services/api/dashboard/settings/settingsApi";
import { useConfirm } from "@/context/ConfirmContext";
import { useSnackbar } from "@/context/SnackbarContext";
import { extractErrorMessage } from "@/utils/errorHandler";
import { formatDateTime } from "@/utils/date.utils";
import { formatBytes } from "@/utils/storage.utils";
import { targetDatabaseActionSchema } from "@/lib/validations/dashboard/settings/settingsValidation";
import { ROUTES } from "@/routes/routes.constants";
import listingStyles from "@/styles/common/CommonListing.module.css";
import tableStyles from "@/styles/common/TableStyles.module.css";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

const OPERATION_FILTER_OPTIONS = [
    { value: "", label: "All Operations" },
    { value: "EXPORT", label: "Backup Export" },
    { value: "RESTORE", label: "Restore to Target" },
    { value: "CLONE", label: "Direct DB Clone" },
    { value: "CLI_EXPORT", label: "CLI Export" },
    { value: "CLI_RESTORE", label: "CLI Restore" },
];

const STATUS_FILTER_OPTIONS = [
    { value: "", label: "All Statuses" },
    { value: "COMPLETED", label: "Completed" },
    { value: "FAILED", label: "Failed" },
    { value: "PENDING", label: "Pending" },
];

export default function DatabaseBackupPage() {
    const confirm = useConfirm();
    const { showSnackbar } = useSnackbar();
    const fileInputRef = useRef(null);

    const {
        data: overviewRes,
        error: overviewError,
        isLoading: overviewLoading,
        isFetching: overviewFetching,
        refetch: refetchOverview,
    } = useGetDatabaseOverviewQuery();
    const { data: globalConfigRes } = useGetGlobalSystemSettingsQuery();

    const [logSearch, setLogSearch] = useState("");
    const [opFilter, setOpFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [logPage, setLogPage] = useState(1);
    const [logPageSize, setLogPageSize] = useState(10);

    const {
        data: logsRes,
        isFetching: logsFetching,
        refetch: refetchLogs,
    } = useGetDatabaseBackupLogsQuery({
        search: logSearch,
        operation_type: opFilter,
        status: statusFilter,
        page: logPage,
        page_size: logPageSize,
    });

    const [testTarget, { isLoading: isTestingTarget }] = useTestTargetDatabaseMutation();
    const [cloneToTarget, { isLoading: isCloning }] = useCloneDatabaseToTargetMutation();

    const [excludeSessionsOnExport, setExcludeSessionsOnExport] = useState(true);
    const [exportFormat, setExportFormat] = useState("csv"); // 'csv' | 'sql'
    const [isDownloading, setIsDownloading] = useState(false);
    const [tableFilter, setTableFilter] = useState("");
    const [tablePage, setTablePage] = useState(1);
    const [tablePageSize, setTablePageSize] = useState(10);
    const [isTableInventoryOpen, setIsTableInventoryOpen] = useState(false);
    const [isAuditLogOpen, setIsAuditLogOpen] = useState(true);

    const [targetMode, setTargetMode] = useState("restore"); // 'restore' | 'clone'
    const [selectedZipFile, setSelectedZipFile] = useState(null);
    const [testedTargetInfo, setTestedTargetInfo] = useState(null);
    const [targetErrorMsg, setTargetErrorMsg] = useState("");
    const [uploadState, setUploadState] = useState(null);
    const [trackedJob, setTrackedJob] = useState(null);
    const [operationStartedAt, setOperationStartedAt] = useState(null);
    const notifiedJobIdsRef = useRef(new Set());
    const dismissedJobIdsRef = useRef(new Set());

    const overview = overviewRes?.data;
    const globalConfig = globalConfigRes?.data;
    const logs = logsRes?.data?.results || [];
    const totalLogs = logsRes?.data?.count ?? 0;
    const totalLogPages = Math.max(1, Math.ceil(totalLogs / logPageSize));

    const trackedJobId = trackedJob?.dbbackup_id || null;
    const isJobPending = trackedJob?.status === "PENDING";

    const rawPollSeconds = Number(
        globalConfig?.backup_status_poll_interval_seconds ??
            overview?.status_poll_interval_seconds ??
            10
    );
    const pollIntervalSeconds =
        Number.isFinite(rawPollSeconds) && rawPollSeconds >= 3
            ? Math.min(300, Math.round(rawPollSeconds))
            : 10;
    const pollIntervalMs = pollIntervalSeconds * 1000;

    const {
        data: jobStatusRes,
        isFetching: isJobFetching,
        refetch: refetchJobStatus,
    } = useGetDatabaseBackupJobStatusQuery(trackedJobId, {
        pollingInterval: pollIntervalMs,
        skip: !trackedJobId || !isJobPending,
    });

    useEffect(() => {
        if (!jobStatusRes?.data) return;
        const nextJob = jobStatusRes.data;
        setTrackedJob(nextJob);

        if (
            (nextJob.status === "COMPLETED" || nextJob.status === "FAILED") &&
            !notifiedJobIdsRef.current.has(nextJob.dbbackup_id)
        ) {
            notifiedJobIdsRef.current.add(nextJob.dbbackup_id);
            refetchLogs();
            refetchOverview();

            if (nextJob.status === "COMPLETED") {
                showSnackbar(
                    `${nextJob.operation_type} completed: ${nextJob.total_tables} table(s), ${Number(
                        nextJob.total_rows || 0
                    ).toLocaleString()} row(s).`,
                    "success",
                    6000
                );
            } else {
                const errText = nextJob.error_message || "Target database operation failed";
                setTargetErrorMsg(errText);
                showSnackbar(errText, "error", 7000);
            }
        }
    }, [jobStatusRes, refetchLogs, refetchOverview, showSnackbar]);

    useEffect(() => {
        if (trackedJob || uploadState || !logs.length) return;
        const activePending = logs.find(
            (item) =>
                item.status === "PENDING" &&
                (item.operation_type === "RESTORE" || item.operation_type === "CLONE") &&
                !dismissedJobIdsRef.current.has(item.dbbackup_id)
        );
        if (activePending) {
            setTrackedJob(activePending);
            const parsedStart = Date.parse(activePending.created_at);
            const elapsedMs = Number(activePending.details?.progress?.elapsed_ms || 0);
            setOperationStartedAt(
                elapsedMs > 0
                    ? Date.now() - elapsedMs
                    : Number.isFinite(parsedStart)
                    ? parsedStart
                    : Date.now()
            );
        }
    }, [logs, trackedJob, uploadState]);

    useEffect(() => {
        if (globalConfig && typeof globalConfig.exclude_sessions_by_default === "boolean") {
            setExcludeSessionsOnExport(globalConfig.exclude_sessions_by_default);
        }
    }, [globalConfig]);

    const targetMethods = useForm({
        resolver: zodResolver(targetDatabaseActionSchema),
        mode: "onChange",
        reValidateMode: "onChange",
        defaultValues: {
            target_db_url: "",
            run_migrations: true,
            truncate_existing: true,
            exclude_sessions: true,
        },
    });

    const watchedTargetUrl = targetMethods.watch("target_db_url");

    useEffect(() => {
        setTestedTargetInfo(null);
        setTargetErrorMsg("");
    }, [watchedTargetUrl]);

    const handleDownloadBackup = async () => {
        setIsDownloading(true);
        try {
            const filename = await downloadDatabaseBackupZip(
                excludeSessionsOnExport,
                exportFormat
            );
            showSnackbar(`Database backup downloaded (${filename})`, "success", 5000);
            refetchOverview();
            refetchLogs();
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Failed to download database backup"), "error", 6000);
        } finally {
            setIsDownloading(false);
        }
    };

    const handleTestTarget = async () => {
        const valid = await targetMethods.trigger("target_db_url");
        if (!valid) return;

        const targetUrl = targetMethods.getValues("target_db_url");
        setTargetErrorMsg("");
        try {
            const res = await testTarget({ target_db_url: targetUrl }).unwrap();
            setTestedTargetInfo(res.data);
            showSnackbar(res.message || "Target database is reachable", "success", 4000);
        } catch (err) {
            const msg = extractErrorMessage(err, "Target connection test failed");
            setTestedTargetInfo(null);
            setTargetErrorMsg(msg);
            showSnackbar(msg, "error", 6000);
        }
    };

    const handleExecuteTargetAction = async (formData) => {
        if (targetMode === "restore" && !selectedZipFile) {
            showSnackbar("Please select a downloaded database backup (.zip or .sql) file first.", "warning", 5000);
            return;
        }

        const isNonEmpty = testedTargetInfo && !testedTargetInfo.is_empty;
        const confirmed = await confirm({
            title: targetMode === "restore" ? "Restore Backup to Target DB" : "Clone Active DB to Target DB",
            message:
                targetMode === "restore"
                    ? `Restore '${selectedZipFile.name}' into the target PostgreSQL database${
                          isNonEmpty ? ` (which currently has ${testedTargetInfo.existing_tables_count} table(s))` : ""
                      }? ${
                          formData.truncate_existing
                              ? "Existing rows on the target database will be cleared before import."
                              : ""
                      }`
                    : `Export the current database and restore all tables directly into the target PostgreSQL database${
                          isNonEmpty ? ` (currently ${testedTargetInfo.existing_tables_count} table(s))` : ""
                      }?`,
            confirmText: targetMode === "restore" ? "Restore Now" : "Clone Database",
            type: isNonEmpty ? "warning" : "info",
        });
        if (!confirmed) return;

        setTargetErrorMsg("");
        const actionStartMs = Date.now();
        setOperationStartedAt(actionStartMs);
        try {
            let startedJob;
            if (targetMode === "restore") {
                const body = new FormData();
                body.append("file", selectedZipFile);
                body.append("target_db_url", formData.target_db_url);
                body.append("run_migrations", formData.run_migrations ? "true" : "false");
                body.append("truncate_existing", formData.truncate_existing ? "true" : "false");

                setTrackedJob(null);
                setUploadState({
                    loaded: 0,
                    total: selectedZipFile.size,
                    percent: 0,
                    fileName: selectedZipFile.name,
                    startedAt: actionStartMs,
                });

                const res = await uploadDatabaseRestoreZipWithProgress(body, (progressInfo) => {
                    setUploadState({
                        ...progressInfo,
                        fileName: selectedZipFile.name,
                        startedAt: actionStartMs,
                    });
                });
                setUploadState(null);
                startedJob = res?.data;
            } else {
                const res = await cloneToTarget({
                    target_db_url: formData.target_db_url,
                    run_migrations: !!formData.run_migrations,
                    truncate_existing: !!formData.truncate_existing,
                    exclude_sessions: !!formData.exclude_sessions,
                }).unwrap();
                startedJob = res?.data;
            }

            if (startedJob) {
                setTrackedJob(startedJob);
            }
            showSnackbar(
                `Background job started. Auto-checking status every ${pollIntervalSeconds}s.`,
                "info",
                4000
            );
            refetchLogs();
        } catch (err) {
            setUploadState(null);
            setOperationStartedAt(null);
            const msg = extractErrorMessage(err, "Target database operation failed");
            setTargetErrorMsg(msg);
            showSnackbar(msg, "error", 7000);
            refetchLogs();
        }
    };

    if (overviewLoading && !overview) {
        return <Loader text="Inspecting active database schema and backup logs..." />;
    }

    if (overviewError && !overview) {
        return (
            <ErrorState
                message={extractErrorMessage(overviewError, "Unable to load database overview.")}
                errorType="error"
                onRetry={() => refetchOverview()}
                retryMsg="Retry"
            />
        );
    }

    const filteredTables = (overview?.tables || []).filter((tbl) =>
        tbl.table_name.toLowerCase().includes(tableFilter.trim().toLowerCase())
    );
    const totalTablePages = Math.max(1, Math.ceil(filteredTables.length / tablePageSize));
    const safeTablePage = Math.min(tablePage, totalTablePages);
    const pagedTables = filteredTables.slice(
        (safeTablePage - 1) * tablePageSize,
        safeTablePage * tablePageSize
    );

    const activeLogFilters = [logSearch, opFilter, statusFilter].filter(Boolean).length;

    return (
        <div className={listingStyles.pageContainer}>
            {/* Header */}
            <div className={listingStyles.pageHeader}>
                <div className={listingStyles.pageTitleWrapper}>
                    <FiDatabase className={listingStyles.pageIcon} />
                    <div>
                        <h1 className={listingStyles.pageTitle}>Database Backup & Migration</h1>
                        <p className={settingsStyles.sectionHint}>
                            Export a full portable backup of your active database or restore it cleanly onto a fresh PostgreSQL instance.
                        </p>
                    </div>
                </div>
                <div className={settingsStyles.headerActions}>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.HOME}>
                        <Button variant="outline" icon={<FiArrowLeft />}>
                            All Settings
                        </Button>
                    </Link>
                    <Button
                        variant="outline"
                        icon={<FiRefreshCw />}
                        isLoading={overviewFetching}
                        loadingText="Refreshing..."
                        onClick={() => {
                            refetchOverview();
                            refetchLogs();
                        }}
                    >
                        Refresh
                    </Button>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.GENERAL}>
                        <Button variant="outline" icon={<FiSettings />}>
                            General Settings
                        </Button>
                    </Link>
                </div>
            </div>

            {/* KPI Cards */}
            <div className={settingsStyles.kpiGrid}>
                <div className={settingsStyles.kpiCard}>
                    <div className={settingsStyles.kpiIconBox}>
                        <FiServer />
                    </div>
                    <div className={settingsStyles.kpiContent}>
                        <div className={settingsStyles.kpiLabel}>Database Engine</div>
                        <div className={settingsStyles.kpiValue}>{overview?.engine || "—"}</div>
                        <div className={settingsStyles.kpiSub} title={overview?.version || ""}>
                            {overview?.version || "—"}
                        </div>
                    </div>
                </div>

                <div className={settingsStyles.kpiCard}>
                    <div className={`${settingsStyles.kpiIconBox} ${settingsStyles.kpiIconInfo}`}>
                        <FiHardDrive />
                    </div>
                    <div className={settingsStyles.kpiContent}>
                        <div className={settingsStyles.kpiLabel}>Active Connection</div>
                        <div className={settingsStyles.kpiValue} title={overview?.database_name || ""}>
                            {overview?.database_name || "—"}
                        </div>
                        <div className={settingsStyles.kpiSub} title={overview?.database_display || ""}>
                            {overview?.database_display || "—"}
                        </div>
                    </div>
                </div>

                <div className={settingsStyles.kpiCard}>
                    <div className={`${settingsStyles.kpiIconBox} ${settingsStyles.kpiIconSuccess}`}>
                        <FiLayers />
                    </div>
                    <div className={settingsStyles.kpiContent}>
                        <div className={settingsStyles.kpiLabel}>Schema & Volume</div>
                        <div className={settingsStyles.kpiValue}>
                            {overview?.total_tables ?? 0} Tables
                        </div>
                        <div className={settingsStyles.kpiSub}>
                            {Number(overview?.total_rows || 0).toLocaleString()} rows • {formatBytes(overview?.database_size_bytes)}
                        </div>
                    </div>
                </div>

                <div className={settingsStyles.kpiCard}>
                    <div className={`${settingsStyles.kpiIconBox} ${settingsStyles.kpiIconWarning}`}>
                        <FiActivity />
                    </div>
                    <div className={settingsStyles.kpiContent}>
                        <div className={settingsStyles.kpiLabel}>Last Backup</div>
                        <div className={settingsStyles.kpiValue}>
                            {overview?.last_backup ? formatBytes(overview.last_backup.file_size_bytes) : "None yet"}
                        </div>
                        <div className={settingsStyles.kpiSub}>
                            {overview?.last_backup
                                ? formatDateTime(overview.last_backup.created_at)
                                : "Download your first archive below"}
                        </div>
                    </div>
                </div>
            </div>

            {/* 3-Step Free DB Rotation Guide */}
            <div className={settingsStyles.guideBanner}>
                <div className={settingsStyles.guideHeader}>
                    <h2 className={settingsStyles.guideTitle}>
                        <FiShield /> Safe Monthly Free-DB Replacement Workflow
                    </h2>
                    <span className={settingsStyles.sectionHint}>
                        Keep the same SECRET_KEY / STORAGE_ENCRYPTION_KEY in Render when switching DATABASE_URL
                    </span>
                </div>
                <div className={settingsStyles.guideStepsGrid}>
                    <div className={settingsStyles.guideStepCard}>
                        <span className={settingsStyles.guideStepNum}>1</span>
                        <div>
                            <div className={settingsStyles.guideStepTitle}>Download Portable Backup</div>
                            <div className={settingsStyles.guideStepDesc}>
                                Export every table and migration record into a SHA-256 verified .zip archive before your free DB expires.
                            </div>
                        </div>
                    </div>
                    <div className={settingsStyles.guideStepCard}>
                        <span className={settingsStyles.guideStepNum}>2</span>
                        <div>
                            <div className={settingsStyles.guideStepTitle}>Upload / Clone to New DB</div>
                            <div className={settingsStyles.guideStepDesc}>
                                Create a new free PostgreSQL instance, test its URL here, and restore the backup .zip or clone directly.
                            </div>
                        </div>
                    </div>
                    <div className={settingsStyles.guideStepCard}>
                        <span className={settingsStyles.guideStepNum}>3</span>
                        <div>
                            <div className={settingsStyles.guideStepTitle}>Switch DATABASE_URL in Host</div>
                            <div className={settingsStyles.guideStepDesc}>
                                Paste the new PostgreSQL URL into Render / .env and restart. All users, sessions, and storage secrets stay intact.
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <DatabaseRestoreProgressCard
                uploadState={uploadState}
                job={trackedJob}
                sessionStartedAt={operationStartedAt}
                pollIntervalSeconds={pollIntervalSeconds}
                onRefreshStatus={() => refetchJobStatus()}
                isRefreshingStatus={isJobFetching}
                settingsHref={ROUTES.DASHBOARD.SETTINGS.GENERAL}
                onDismiss={() => {
                    if (trackedJob?.dbbackup_id) {
                        dismissedJobIdsRef.current.add(trackedJob.dbbackup_id);
                    }
                    setTrackedJob(null);
                    setOperationStartedAt(null);
                }}
            />

            {/* Main Action Panels (Balanced 2-Column Row) */}
            <div className={settingsStyles.twoColGrid}>
                {/* Left Card: Export Full Database Backup */}
                <div className={settingsStyles.panelCard}>
                    <div className={settingsStyles.panelHeader}>
                        <div>
                            <h2 className={settingsStyles.panelTitle}>
                                <FiDownload /> Export Full Database Backup
                            </h2>
                            <p className={settingsStyles.sectionHint}>
                                Download a complete snapshot of your active database in CSV ZIP or SQL format.
                            </p>
                        </div>
                    </div>

                    <div className={settingsStyles.cardBodyStack}>
                        <div>
                            <div
                                className={settingsStyles.sectionHint}
                                style={{ marginBottom: "var(--spacing-unit-2)", fontWeight: 600, color: "var(--foreground)" }}
                            >
                                Select Backup Format
                            </div>
                            <div className={settingsStyles.formatChoiceGrid} role="group" aria-label="Backup export format">
                                <button
                                    type="button"
                                    className={`${settingsStyles.formatChoiceCard} ${
                                        exportFormat === "csv" ? settingsStyles.formatChoiceCardActive : ""
                                    }`}
                                    onClick={() => setExportFormat("csv")}
                                >
                                    <div className={settingsStyles.formatChoiceHeader}>
                                        <span className={settingsStyles.formatChoiceTitle}>CSV Archive (.zip)</span>
                                        <span className={settingsStyles.formatChoiceTag}>COPY ZIP</span>
                                    </div>
                                    <span className={settingsStyles.sectionHint}>
                                        Per-table CSVs + manifest.json + SHA-256 verification. Best for fast Dashboard Restore.
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    className={`${settingsStyles.formatChoiceCard} ${
                                        exportFormat === "sql" ? settingsStyles.formatChoiceCardActive : ""
                                    }`}
                                    onClick={() => setExportFormat("sql")}
                                >
                                    <div className={settingsStyles.formatChoiceHeader}>
                                        <span className={settingsStyles.formatChoiceTitle}>SQL Script (.sql)</span>
                                        <span className={settingsStyles.formatChoiceTag}>Plain SQL</span>
                                    </div>
                                    <span className={settingsStyles.sectionHint}>
                                        DDL, batched INSERTs & sequences. Runs in psql, pgAdmin, Supabase, or Restore here.
                                    </span>
                                </button>
                            </div>
                        </div>

                        <div className={settingsStyles.exportStatsGrid}>
                            <div className={settingsStyles.telemetryBox}>
                                <div className={settingsStyles.telemetryLabel}>Included Scope</div>
                                <div className={settingsStyles.telemetryValue}>
                                    {overview?.total_tables ?? 0} tables
                                </div>
                            </div>
                            <div className={settingsStyles.telemetryBox}>
                                <div className={settingsStyles.telemetryLabel}>Active Volume</div>
                                <div className={settingsStyles.telemetryValue}>
                                    {formatBytes(overview?.database_size_bytes)}
                                </div>
                            </div>
                            <div className={settingsStyles.telemetryBox}>
                                <div className={settingsStyles.telemetryLabel}>Email Alerts</div>
                                <div
                                    className={settingsStyles.telemetryValue}
                                    title={globalConfig?.backup_notify_email || "Not configured in General Settings"}
                                >
                                    {globalConfig?.backup_notify_email || "Off"}
                                </div>
                            </div>
                        </div>

                        <div className={settingsStyles.sectionBox}>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={excludeSessionsOnExport}
                                    onChange={(e) => setExcludeSessionsOnExport(e.target.checked)}
                                    className="w-4 h-4 accent-[var(--primary-500)]"
                                />
                                <span style={{ fontSize: "var(--text-sm)", color: "var(--foreground)" }}>
                                    Exclude transient <code>django_session</code> rows (keeps backup smaller)
                                </span>
                            </label>
                            <span className={settingsStyles.sectionHint}>
                                Backup prefix: <code>{globalConfig?.backup_filename_prefix || "lifehub_db"}</code> •{" "}
                                <code>django_migrations</code> is always protected and included.
                            </span>
                        </div>

                        <div className={settingsStyles.cardFooterRow}>
                            <Button
                                variant="primary"
                                icon={<FiDownload />}
                                isLoading={isDownloading}
                                loadingText={
                                    exportFormat === "sql" ? "Generating SQL..." : "Exporting Archive..."
                                }
                                onClick={handleDownloadBackup}
                            >
                                {exportFormat === "sql"
                                    ? "Download Database Backup (.sql)"
                                    : "Download Database Backup (.zip)"}
                            </Button>
                            <Link
                                href={ROUTES.DASHBOARD.SETTINGS.GENERAL}
                                className={settingsStyles.sectionHint}
                                style={{ color: "var(--primary)", textDecoration: "underline" }}
                            >
                                Configure defaults &amp; alerts
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Right Card: Restore / Clone to Target DB */}
                <div className={settingsStyles.panelCard}>
                    <div className={settingsStyles.panelHeader}>
                        <div>
                            <h2 className={settingsStyles.panelTitle}>
                                <FiUploadCloud /> Restore or Clone to New DB
                            </h2>
                            <p className={settingsStyles.sectionHint}>
                                Push data safely into a new PostgreSQL instance without modifying your active DB.
                            </p>
                        </div>

                        <div className={settingsStyles.modeTabs}>
                            <button
                                type="button"
                                className={`${settingsStyles.modeTab} ${
                                    targetMode === "restore" ? settingsStyles.modeTabActive : ""
                                }`}
                                onClick={() => setTargetMode("restore")}
                            >
                                Upload File
                            </button>
                            <button
                                type="button"
                                className={`${settingsStyles.modeTab} ${
                                    targetMode === "clone" ? settingsStyles.modeTabActive : ""
                                }`}
                                onClick={() => setTargetMode("clone")}
                            >
                                1-Click Clone
                            </button>
                        </div>
                    </div>

                    <FormProvider {...targetMethods}>
                        <form
                            onSubmit={targetMethods.handleSubmit(handleExecuteTargetAction)}
                            className={settingsStyles.cardBodyStack}
                        >
                            <FormInput
                                name="target_db_url"
                                label="Target PostgreSQL Connection URL"
                                type="password"
                                placeholder="postgresql://user:password@host:5432/dbname?sslmode=require"
                                required
                                description="Credentials are used only for this migration and are never saved in logs or DB."
                            />

                            <div className={settingsStyles.actionRow}>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    icon={<FiActivity />}
                                    isLoading={isTestingTarget}
                                    loadingText="Testing..."
                                    onClick={handleTestTarget}
                                >
                                    Test Target Connection
                                </Button>
                            </div>

                            {testedTargetInfo && (
                                <div
                                    className={`${settingsStyles.statusCallout} ${
                                        testedTargetInfo.is_empty
                                            ? settingsStyles.statusCalloutSuccess
                                            : settingsStyles.statusCalloutWarning
                                    }`}
                                >
                                    <strong>
                                        <FiCheckCircle style={{ display: "inline", marginRight: 6 }} />
                                        Connected: {testedTargetInfo.database_name} ({testedTargetInfo.version})
                                    </strong>
                                    <span>
                                        Host: {testedTargetInfo.masked_url} •{" "}
                                        {testedTargetInfo.is_empty
                                            ? "Empty database (ready for fresh restore)"
                                            : `${testedTargetInfo.existing_tables_count} existing table(s) detected`}
                                    </span>
                                </div>
                            )}

                            {targetErrorMsg && (
                                <div className={`${settingsStyles.statusCallout} ${settingsStyles.statusCalloutDanger}`}>
                                    <strong>
                                        <FiAlertCircle style={{ display: "inline", marginRight: 6 }} />
                                        Target Connection / Migration Error
                                    </strong>
                                    <span style={{ whiteSpace: "pre-line" }}>{targetErrorMsg}</span>
                                </div>
                            )}

                            {targetMode === "restore" && (
                                <div>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".zip,.sql,application/zip,application/sql,text/plain"
                                        className={settingsStyles.fileInputHidden}
                                        onChange={(e) => {
                                            const file = e.target.files?.[0] || null;
                                            setSelectedZipFile(file);
                                        }}
                                    />
                                    <div
                                        className={settingsStyles.fileDropBox}
                                        onClick={() => fileInputRef.current?.click()}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                fileInputRef.current?.click();
                                            }
                                        }}
                                    >
                                        <FiUploadCloud size={24} style={{ color: "var(--primary)" }} />
                                        {selectedZipFile ? (
                                            <>
                                                <strong style={{ fontSize: "var(--text-sm)", color: "var(--foreground)" }}>
                                                    {selectedZipFile.name}
                                                </strong>
                                                <span className={settingsStyles.sectionHint}>
                                                    {formatBytes(selectedZipFile.size)} • Click to replace backup file
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <strong style={{ fontSize: "var(--text-sm)", color: "var(--foreground)" }}>
                                                    Select Downloaded Database Backup (.zip or .sql)
                                                </strong>
                                                <span className={settingsStyles.sectionHint}>
                                                    Supports Life Hub CSV ZIP archives (.zip) or SQL dump files (.sql)
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className={settingsStyles.sectionBox}>
                                <FormCheckbox
                                    name="run_migrations"
                                    label="Run Django migrations on target DB first (recommended for empty DB)"
                                />
                                <FormCheckbox
                                    name="truncate_existing"
                                    label="Clear seeded/existing target rows before import so primary keys match identically"
                                />
                                {targetMode === "clone" && (
                                    <FormCheckbox
                                        name="exclude_sessions"
                                        label="Exclude transient django_session rows when cloning"
                                    />
                                )}
                            </div>

                            <div className={settingsStyles.cardFooterRow}>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    icon={targetMode === "restore" ? <FiUploadCloud /> : <FiCopy />}
                                    isLoading={!!uploadState || isCloning || isJobPending}
                                    loadingText={
                                        uploadState
                                            ? `Uploading (${uploadState.percent || 0}%)...`
                                            : isJobPending
                                            ? "Job Running..."
                                            : "Starting Clone..."
                                    }
                                >
                                    {targetMode === "restore"
                                        ? "Restore Backup to Target DB"
                                        : "Clone Active DB to Target DB"}
                                </Button>
                                <span className={settingsStyles.sectionHint}>
                                    Status check interval: {pollIntervalSeconds}s
                                </span>
                            </div>
                        </form>
                    </FormProvider>
                </div>
            </div>

            {/* Full-Width Collapsible Database Table Inventory (Default Closed) */}
            <div className={`${settingsStyles.panelCard} ${settingsStyles.fullWidthSection}`}>
                <div
                    className={`${settingsStyles.panelHeader} ${settingsStyles.collapsibleHeader} ${
                        !isTableInventoryOpen ? settingsStyles.panelHeaderCollapsed : ""
                    }`}
                    onClick={() => setIsTableInventoryOpen((prev) => !prev)}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isTableInventoryOpen}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setIsTableInventoryOpen((prev) => !prev);
                        }
                    }}
                >
                    <div>
                        <h2 className={settingsStyles.panelTitle}>
                            <FiLayers /> Active Database Table Inventory ({filteredTables.length})
                        </h2>
                        <p className={settingsStyles.sectionHint}>
                            Inspect row counts and PostgreSQL storage footprint across all schema tables.
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        icon={isTableInventoryOpen ? <FiChevronUp /> : <FiChevronDown />}
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsTableInventoryOpen((prev) => !prev);
                        }}
                    >
                        {isTableInventoryOpen ? "Hide Tables" : "Show Tables"}
                    </Button>
                </div>

                {isTableInventoryOpen && (
                    <TableLayout
                        headerProps={{
                            searchTerm: tableFilter,
                            setSearchTerm: (val) => {
                                setTableFilter(val);
                                setTablePage(1);
                            },
                            placeholder: "Filter table names...",
                            activeFilterCount: tableFilter ? 1 : 0,
                            onClearFilters: () => {
                                setTableFilter("");
                                setTablePage(1);
                            },
                        }}
                        paginationProps={{
                            dataLength: pagedTables.length,
                            totalCount: filteredTables.length,
                            currentPage: safeTablePage,
                            totalPages: totalTablePages,
                            pageSize: tablePageSize,
                            onPageChange: setTablePage,
                            onPageSizeChange: (nextSize) => {
                                setTablePageSize(nextSize);
                                setTablePage(1);
                            },
                            isFetching: overviewFetching,
                        }}
                    >
                        <DatabaseTableInventoryTable
                            tables={pagedTables}
                            startIndex={(safeTablePage - 1) * tablePageSize}
                        />
                    </TableLayout>
                )}
            </div>

            {/* Collapsible Backup & Restore Audit History */}
            <div className={settingsStyles.panelCard}>
                <div
                    className={`${settingsStyles.panelHeader} ${settingsStyles.collapsibleHeader} ${
                        !isAuditLogOpen ? settingsStyles.panelHeaderCollapsed : ""
                    }`}
                    onClick={() => setIsAuditLogOpen((prev) => !prev)}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isAuditLogOpen}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setIsAuditLogOpen((prev) => !prev);
                        }
                    }}
                >
                    <div>
                        <h2 className={settingsStyles.panelTitle}>
                            <FiDatabase /> Database Backup & Restore Audit Log ({totalLogs})
                        </h2>
                        <p className={settingsStyles.sectionHint}>
                            Track every CSV/SQL backup download, target DB restore, direct clone, and CLI recovery command.
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        icon={isAuditLogOpen ? <FiChevronUp /> : <FiChevronDown />}
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsAuditLogOpen((prev) => !prev);
                        }}
                    >
                        {isAuditLogOpen ? "Hide Log" : "Show Log"}
                    </Button>
                </div>

                {isAuditLogOpen && (
                    <TableLayout
                        headerProps={{
                            searchTerm: logSearch,
                            setSearchTerm: (val) => {
                                setLogSearch(val);
                                setLogPage(1);
                            },
                            placeholder: "Search archive name, ID, or target host...",
                            filters: [
                                {
                                    label: "Operation",
                                    value: opFilter,
                                    onChange: (val) => {
                                        setOpFilter(val);
                                        setLogPage(1);
                                    },
                                    options: OPERATION_FILTER_OPTIONS,
                                },
                                {
                                    label: "Status",
                                    value: statusFilter,
                                    onChange: (val) => {
                                        setStatusFilter(val);
                                        setLogPage(1);
                                    },
                                    options: STATUS_FILTER_OPTIONS,
                                },
                            ],
                            activeFilterCount: activeLogFilters,
                            onClearFilters: () => {
                                setLogSearch("");
                                setOpFilter("");
                                setStatusFilter("");
                                setLogPage(1);
                            },
                        }}
                        paginationProps={{
                            dataLength: logs.length,
                            totalCount: totalLogs,
                            currentPage: logPage,
                            totalPages: totalLogPages,
                            pageSize: logPageSize,
                            onPageChange: setLogPage,
                            onPageSizeChange: (nextSize) => {
                                setLogPageSize(nextSize);
                                setLogPage(1);
                            },
                            isFetching: logsFetching,
                        }}
                    >
                        <DatabaseBackupLogTable logs={logs} />
                    </TableLayout>
                )}
            </div>
        </div>
    );
}
