"use client";

import tableStyles from "@/styles/common/TableStyles.module.css";
import { formatDateTime } from "@/utils/date.utils";
import { formatBytes } from "@/utils/storage.utils";
import { FiClock, FiDatabase, FiMail } from "react-icons/fi";

const STATUS_MAP = {
    COMPLETED: tableStyles.statusActive,
    PENDING: tableStyles.statusWarning,
    FAILED: tableStyles.statusInactive,
};

const FORMAT_LABELS = {
    ZIP_COPY: "CSV (.zip)",
    SQL_DUMP: "SQL (.sql)",
    PG_DUMP: "PG_DUMP",
};

function formatDurationMs(durationMs) {
    if (durationMs === null || durationMs === undefined || Number.isNaN(Number(durationMs))) {
        return "—";
    }
    const ms = Math.max(0, Number(durationMs));
    if (ms < 1000) return `${Math.round(ms)}ms`;
    const totalSec = ms / 1000;
    if (totalSec < 60) return `${totalSec.toFixed(1)}s`;
    const rounded = Math.round(totalSec);
    const mins = Math.floor(rounded / 60);
    const secs = rounded % 60;
    if (mins < 60) return `${mins}m ${secs}s`;
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ${mins % 60}m ${secs}s`;
}

export default function DatabaseBackupLogTable({ logs = [] }) {
    if (!logs || logs.length === 0) {
        return (
            <div className={tableStyles.emptyTable}>
                <div className={tableStyles.emptyIcon}>
                    <FiDatabase />
                </div>
                <p className={tableStyles.emptyText}>No database backup or restore operations recorded yet</p>
            </div>
        );
    }

    return (
        <div className={tableStyles.tableContainer}>
            <table className={tableStyles.dataTable}>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Operation</th>
                        <th>Archive File</th>
                        <th>Source & Target DB</th>
                        <th>Tables & Rows</th>
                        <th>Duration</th>
                        <th>Status</th>
                        <th>Executed By</th>
                        <th>Timestamp</th>
                    </tr>
                </thead>
                <tbody>
                    {logs.map((log) => {
                        const durationMs =
                            log.duration_ms ??
                            log.details?.duration_ms ??
                            log.details?.progress?.elapsed_ms ??
                            null;
                        const notification = log.details?.notification;
                        return (
                            <tr key={log.dbbackup_id} className={tableStyles.tableRow}>
                                <td className={tableStyles.idCell}>
                                    <span className={tableStyles.idBadge}>{log.dbbackup_id}</span>
                                </td>
                                <td>
                                    <span className={tableStyles.categoryBadge}>{log.operation_type}</span>
                                </td>
                                <td>
                                    <div className={tableStyles.nameContainer} style={{ maxWidth: "230px" }}>
                                        <span
                                            className={tableStyles.mainName}
                                            style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                                            title={log.file_name}
                                        >
                                            {log.file_name}
                                        </span>
                                        <span className={tableStyles.slugText}>
                                            {FORMAT_LABELS[log.backup_format] || log.backup_format || "ZIP"} •{" "}
                                            {formatBytes(log.file_size_bytes)}
                                            {log.checksum_sha256 ? ` • ${log.checksum_sha256.slice(0, 10)}...` : ""}
                                        </span>
                                    </div>
                                </td>
                                <td>
                                    <div className={tableStyles.nameContainer} style={{ maxWidth: "230px" }}>
                                        <span
                                            className={tableStyles.subName}
                                            style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                                            title={log.source_db_display || ""}
                                        >
                                            From: {log.source_db_display || "Active DB"}
                                        </span>
                                        {log.target_db_display && (
                                            <span
                                                className={tableStyles.subName}
                                                style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                                                title={log.target_db_display}
                                            >
                                                To: {log.target_db_display}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td>
                                    <span className={tableStyles.mutedText}>
                                        {log.total_tables} table(s) • {Number(log.total_rows || 0).toLocaleString()} row(s)
                                    </span>
                                </td>
                                <td>
                                    <span
                                        className={
                                            log.status === "PENDING"
                                                ? `${tableStyles.statusBadge} ${tableStyles.statusWarning}`
                                                : tableStyles.mainName
                                        }
                                        title={
                                            durationMs !== null
                                                ? `${Number(durationMs).toLocaleString()} ms`
                                                : "Duration unavailable"
                                        }
                                    >
                                        <FiClock style={{ display: "inline", marginRight: 4 }} />
                                        {log.status === "PENDING"
                                            ? durationMs !== null
                                                ? `${formatDurationMs(durationMs)} (running)`
                                                : "Running..."
                                            : formatDurationMs(durationMs)}
                                    </span>
                                </td>
                                <td>
                                    <div className={tableStyles.nameContainer}>
                                        <span
                                            className={`${tableStyles.statusBadge} ${STATUS_MAP[log.status] || tableStyles.statusMuted}`}
                                            title={log.error_message || ""}
                                        >
                                            {log.status}
                                        </span>
                                        {notification?.to && (
                                            <span
                                                className={tableStyles.subName}
                                                title={`Notification email to ${notification.to}`}
                                            >
                                                <FiMail style={{ display: "inline", marginRight: 3 }} />
                                                {notification.sent ? "Emailed" : "Email failed"}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td>
                                    <span className={tableStyles.mutedText}>
                                        {log.created_by_email || "CLI / System"}
                                    </span>
                                </td>
                                <td>
                                    <span className={tableStyles.dateText}>
                                        {log.created_at ? formatDateTime(log.created_at) : "—"}
                                    </span>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
