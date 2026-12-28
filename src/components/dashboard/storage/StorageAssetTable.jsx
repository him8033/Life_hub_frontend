"use client";

import tableStyles from "@/styles/common/TableStyles.module.css";
import Button from "@/components/common/buttons/Button";
import { formatDateTime } from "@/utils/date.utils";
import { formatBytes } from "@/utils/storage.utils";
import { FiCopy, FiDownload, FiExternalLink, FiFile, FiTrash2 } from "react-icons/fi";

const STATUS_CLASS_MAP = {
    ACTIVE: tableStyles.statusActive,
    MIGRATING: tableStyles.statusWarning,
    ORPHANED: tableStyles.statusPending,
    DELETED: tableStyles.statusInactive,
};

export default function StorageAssetTable({
    assets = [],
    onCopyUrl,
    onDownload,
    onDelete,
    isLoading = false,
}) {
    if (!assets || assets.length === 0) {
        return (
            <div className={tableStyles.emptyTable}>
                <div className={tableStyles.emptyIcon}>
                    <FiFile />
                </div>
                <p className={tableStyles.emptyText}>No stored media assets found</p>
            </div>
        );
    }

    return (
        <div className={tableStyles.tableContainer}>
            <table className={tableStyles.dataTable}>
                <thead>
                    <tr>
                        <th>Asset ID</th>
                        <th>File & Signature</th>
                        <th>Instance & Prefix</th>
                        <th>Owner Entity</th>
                        <th>Size</th>
                        <th>Status</th>
                        <th>Uploaded</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {assets.map((asset) => {
                        const statusClass =
                            STATUS_CLASS_MAP[asset.status] || tableStyles.statusMuted;

                        return (
                            <tr key={asset.storageasset_id} className={tableStyles.tableRow}>
                                <td className={tableStyles.idCell}>
                                    <span className={tableStyles.idBadge}>{asset.storageasset_id}</span>
                                </td>

                                <td>
                                    <div className={tableStyles.nameContainer}>
                                        <div className={tableStyles.mainName}>{asset.file_name}</div>
                                        <div className={tableStyles.subName}>
                                            .{asset.file_extension} • {asset.mime_type}
                                        </div>
                                        {asset.remote_file_key && (
                                            <div className={tableStyles.slugText} title={asset.remote_file_key}>
                                                {asset.remote_file_key.length > 48
                                                    ? `${asset.remote_file_key.slice(0, 48)}...`
                                                    : asset.remote_file_key}
                                            </div>
                                        )}
                                        {asset.sha256_hash && (
                                            <div className={tableStyles.slugText} title={asset.sha256_hash}>
                                                SHA256: {asset.sha256_hash.slice(0, 12)}...
                                            </div>
                                        )}
                                    </div>
                                </td>

                                <td>
                                    <div className={tableStyles.nameContainer}>
                                        <span className={tableStyles.categoryBadge}>
                                            {asset.instance_prefix}
                                        </span>
                                        <span className={tableStyles.subName}>
                                            {asset.instance_name} ({asset.provider_name})
                                        </span>
                                    </div>
                                </td>

                                <td>
                                    <div className={tableStyles.nameContainer}>
                                        <span className={tableStyles.mainName}>{asset.entity_type}</span>
                                        <span className={tableStyles.slugText}>{asset.entity_id}</span>
                                    </div>
                                </td>

                                <td>
                                    <span className={tableStyles.mutedText}>
                                        {formatBytes(asset.file_size_bytes)}
                                    </span>
                                </td>

                                <td>
                                    <span className={`${tableStyles.statusBadge} ${statusClass}`}>
                                        {asset.status}
                                    </span>
                                </td>

                                <td>
                                    <span className={tableStyles.dateText}>
                                        {asset.created_at ? formatDateTime(asset.created_at) : "—"}
                                    </span>
                                </td>

                                <td>
                                    <div className={tableStyles.actionsContainer}>
                                        {asset.public_url && asset.allow_reads && (
                                            <a
                                                href={asset.public_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title="Open Public URL"
                                            >
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    icon={<FiExternalLink />}
                                                    className={tableStyles.iconButton}
                                                />
                                            </a>
                                        )}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            icon={<FiCopy />}
                                            onClick={() => onCopyUrl(asset)}
                                            disabled={isLoading || !asset.public_url}
                                            className={tableStyles.iconButton}
                                            title="Copy URL"
                                        />
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            icon={<FiDownload />}
                                            onClick={() => !isLoading && onDownload(asset)}
                                            disabled={isLoading || !asset.allow_reads}
                                            className={tableStyles.iconButton}
                                            title="Download File"
                                        />
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            icon={<FiTrash2 />}
                                            onClick={() => !isLoading && onDelete(asset)}
                                            disabled={isLoading}
                                            className={tableStyles.iconButton}
                                            title="Delete Asset"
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
