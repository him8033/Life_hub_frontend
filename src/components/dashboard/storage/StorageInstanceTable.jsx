"use client";

import tableStyles from "@/styles/common/TableStyles.module.css";
import storageStyles from "@/styles/dashboard/StorageHub.module.css";
import Button from "@/components/common/buttons/Button";
import { formatDateTime } from "@/utils/date.utils";
import { formatBytes } from "@/utils/storage.utils";
import {
    FiActivity,
    FiArrowRightCircle,
    FiDownload,
    FiEdit,
    FiFolderPlus,
    FiHardDrive,
    FiRefreshCw,
    FiRepeat,
    FiTrash2,
    FiUploadCloud,
} from "react-icons/fi";

const MODE_BADGE_MAP = {
    active: tableStyles.statusActive,
    warning: tableStyles.statusWarning,
    pending: tableStyles.statusPending,
    inactive: tableStyles.statusInactive,
    muted: tableStyles.statusMuted,
};

const HEALTH_BADGE_MAP = {
    HEALTHY: tableStyles.statusActive,
    ERROR: tableStyles.statusInactive,
    UNKNOWN: tableStyles.statusMuted,
};

export default function StorageInstanceTable({
    instances = [],
    onEdit,
    onDelete,
    onTest,
    onUpload,
    onSyncBucket,
    onBackup,
    onRestore,
    onMigrate,
    onReassignAssets,
    onToggleActive,
    isLoading = false,
}) {
    if (!instances || instances.length === 0) {
        return (
            <div className={tableStyles.emptyTable}>
                <div className={tableStyles.emptyIcon}>
                    <FiHardDrive />
                </div>
                <p className={tableStyles.emptyText}>No storage instances connected yet</p>
            </div>
        );
    }

    return (
        <div className={tableStyles.tableContainer}>
            <table className={tableStyles.dataTable}>
                <thead>
                    <tr>
                        <th>ID & Prefix</th>
                        <th>Instance & Provider</th>
                        <th>Mode & Flags</th>
                        <th>Priority & Rules</th>
                        <th>Quota & Files</th>
                        <th>Health</th>
                        <th>Updated</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {instances.map((inst) => {
                        const modeClass =
                            MODE_BADGE_MAP[inst.mode?.badge_variant] || tableStyles.statusMuted;
                        const healthClass =
                            HEALTH_BADGE_MAP[inst.last_health_status] || tableStyles.statusMuted;
                        const usagePct = Number(inst.usage_percentage || 0);
                        const quotaFillClass =
                            usagePct >= 90
                                ? storageStyles.quotaBarFillDanger
                                : usagePct >= 75
                                    ? storageStyles.quotaBarFillWarn
                                    : "";

                        return (
                            <tr key={inst.storageinstance_id} className={tableStyles.tableRow}>
                                <td className={tableStyles.idCell}>
                                    <div className={tableStyles.nameContainer}>
                                        <span className={tableStyles.idBadge}>
                                            {inst.prefix}
                                        </span>
                                        <span className={tableStyles.slugText}>
                                            {inst.storageinstance_id}
                                        </span>
                                    </div>
                                </td>

                                <td>
                                    <div className={tableStyles.nameContainer}>
                                        <div className={tableStyles.mainName}>{inst.name}</div>
                                        <div className={tableStyles.subName}>
                                            {inst.provider?.name} ({inst.provider?.adapter_code})
                                        </div>
                                        {inst.public_base_url && (
                                            <div className={tableStyles.slugText} title={inst.public_base_url}>
                                                {inst.public_base_url.length > 42
                                                    ? `${inst.public_base_url.slice(0, 42)}...`
                                                    : inst.public_base_url}
                                            </div>
                                        )}
                                    </div>
                                </td>

                                <td>
                                    <div className={tableStyles.nameContainer}>
                                        <span className={`${tableStyles.statusBadge} ${modeClass}`}>
                                            {inst.mode?.name || "Unknown"}
                                        </span>
                                        <div style={{ marginTop: "6px" }}>
                                            <Button
                                                variant={inst.is_active ? "success" : "danger"}
                                                size="sm"
                                                onClick={() =>
                                                    !isLoading &&
                                                    onToggleActive(inst)
                                                }
                                                disabled={isLoading}
                                            >
                                                {inst.is_active ? "Enabled" : "Disabled"}
                                            </Button>
                                        </div>
                                    </div>
                                </td>

                                <td>
                                    <div className={tableStyles.nameContainer}>
                                        <span className={tableStyles.countBadge}>
                                            Priority #{inst.priority}
                                        </span>
                                        <div className={storageStyles.pillGroup} style={{ marginTop: "6px" }}>
                                            {inst.allowed_extensions?.length > 0 ? (
                                                inst.allowed_extensions.slice(0, 4).map((ext) => (
                                                    <span key={ext} className={storageStyles.pill}>
                                                        .{ext}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className={`${storageStyles.pill} ${storageStyles.pillMuted}`}>
                                                    Global Rules
                                                </span>
                                            )}
                                            {inst.allowed_extensions?.length > 4 && (
                                                <span className={`${storageStyles.pill} ${storageStyles.pillMuted}`}>
                                                    +{inst.allowed_extensions.length - 4}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </td>

                                <td>
                                    <div className={tableStyles.nameContainer}>
                                        <span className={tableStyles.mainName}>
                                            {formatBytes(inst.used_storage_bytes)} / {formatBytes(inst.max_storage_bytes)}
                                        </span>
                                        <div className={storageStyles.quotaBarTrack}>
                                            <div
                                                className={`${storageStyles.quotaBarFill} ${quotaFillClass}`}
                                                style={{ width: `${Math.min(100, usagePct)}%` }}
                                            />
                                        </div>
                                        <span className={tableStyles.slugText} style={{ marginTop: "4px" }}>
                                            {inst.files_count} file(s) • {usagePct}%
                                        </span>
                                    </div>
                                </td>

                                <td>
                                    <span
                                        className={`${tableStyles.statusBadge} ${healthClass}`}
                                        title={inst.last_health_message || "Not tested yet"}
                                    >
                                        {inst.last_health_status || "UNKNOWN"}
                                    </span>
                                </td>

                                <td>
                                    <span className={tableStyles.dateText}>
                                        {inst.updated_at ? formatDateTime(inst.updated_at) : "—"}
                                    </span>
                                </td>

                                <td>
                                    <div className={tableStyles.actionsContainer}>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            icon={<FiActivity />}
                                            onClick={() => !isLoading && onTest(inst)}
                                            disabled={isLoading}
                                            className={tableStyles.iconButton}
                                            title="Test Connection"
                                        />
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            icon={<FiFolderPlus />}
                                            onClick={() => !isLoading && onUpload?.(inst)}
                                            disabled={isLoading || !inst.is_active || !inst.mode?.allow_uploads}
                                            className={tableStyles.iconButton}
                                            title="Upload Files or Folder Manually"
                                        />
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            icon={<FiRefreshCw />}
                                            onClick={() => !isLoading && onSyncBucket?.(inst)}
                                            disabled={isLoading || !inst.is_active || !inst.mode?.allow_reads}
                                            className={tableStyles.iconButton}
                                            title="Scan & Register Manually Uploaded Cloud Files"
                                        />
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            icon={<FiDownload />}
                                            onClick={() => !isLoading && onBackup(inst)}
                                            disabled={isLoading}
                                            className={tableStyles.iconButton}
                                            title="Backup Instance (Download ZIP)"
                                        />
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            icon={<FiUploadCloud />}
                                            onClick={() => !isLoading && onRestore(inst)}
                                            disabled={isLoading}
                                            className={tableStyles.iconButton}
                                            title="Restore / Upload ZIP to Instance"
                                        />
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            icon={<FiRepeat />}
                                            onClick={() => !isLoading && onMigrate(inst)}
                                            disabled={isLoading}
                                            className={tableStyles.iconButton}
                                            title="Migrate Files to Another Instance"
                                        />
                                        {onReassignAssets &&
                                            inst.provider?.adapter_code !== "gdrive" &&
                                            inst.provider?.adapter_code !== "vimeo" && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    icon={<FiArrowRightCircle />}
                                                    onClick={() => !isLoading && onReassignAssets(inst)}
                                                    disabled={isLoading || !inst.files_count}
                                                    className={tableStyles.iconButton}
                                                    title="Reassign Asset Paths to New Bucket/Instance (Zero Re-Sync)"
                                                />
                                            )}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            icon={<FiEdit />}
                                            onClick={() => !isLoading && onEdit(inst)}
                                            disabled={isLoading}
                                            className={tableStyles.iconButton}
                                            title="Edit Instance"
                                        />
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            icon={<FiTrash2 />}
                                            onClick={() => !isLoading && onDelete(inst)}
                                            disabled={isLoading}
                                            className={tableStyles.iconButton}
                                            title="Delete Instance"
                                        />
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
