"use client";

import tableStyles from "@/styles/common/TableStyles.module.css";
import { formatDateTime } from "@/utils/date.utils";
import { formatBytes } from "@/utils/storage.utils";
import { FiArchive } from "react-icons/fi";

const STATUS_MAP = {
    COMPLETED: tableStyles.statusActive,
    PENDING: tableStyles.statusWarning,
    FAILED: tableStyles.statusInactive,
};

export default function StorageBackupTable({ backups = [] }) {
    if (!backups || backups.length === 0) {
        return (
            <div className={tableStyles.emptyTable}>
                <div className={tableStyles.emptyIcon}>
                    <FiArchive />
                </div>
                <p className={tableStyles.emptyText}>No backup, restore, or migration operations recorded yet</p>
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
                        <th>Instance</th>
                        <th>Archive / Target</th>
                        <th>Files & Size</th>
                        <th>Status</th>
                        <th>Executed By</th>
                        <th>Timestamp</th>
                    </tr>
                </thead>
                <tbody>
                    {backups.map((b) => (
                        <tr key={b.storagebackup_id} className={tableStyles.tableRow}>
                            <td className={tableStyles.idCell}>
                                <span className={tableStyles.idBadge}>{b.storagebackup_id}</span>
                            </td>
                            <td>
                                <span className={tableStyles.categoryBadge}>{b.backup_type}</span>
                            </td>
                            <td>
                                <div className={tableStyles.nameContainer}>
                                    <span className={tableStyles.mainName}>{b.instance_name}</span>
                                    <span className={tableStyles.slugText}>{b.instance_prefix}</span>
                                </div>
                            </td>
                            <td>
                                <div className={tableStyles.nameContainer}>
                                    <span className={tableStyles.mainName}>{b.backup_file_name}</span>
                                    {b.checksum_sha256 && (
                                        <span className={tableStyles.slugText}>
                                            SHA256: {b.checksum_sha256.slice(0, 12)}...
                                        </span>
                                    )}
                                </div>
                            </td>
                            <td>
                                <span className={tableStyles.mutedText}>
                                    {b.total_files} file(s) • {formatBytes(b.total_size_bytes)}
                                </span>
                            </td>
                            <td>
                                <span
                                    className={`${tableStyles.statusBadge} ${STATUS_MAP[b.status] || tableStyles.statusMuted}`}
                                    title={b.error_message || ""}
                                >
                                    {b.status}
                                </span>
                            </td>
                            <td>
                                <span className={tableStyles.mutedText}>
                                    {b.created_by_email || "System"}
                                </span>
                            </td>
                            <td>
                                <span className={tableStyles.dateText}>
                                    {b.created_at ? formatDateTime(b.created_at) : "—"}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
