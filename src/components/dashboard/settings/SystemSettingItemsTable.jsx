"use client";

import Button from "@/components/common/buttons/Button";
import tableStyles from "@/styles/common/TableStyles.module.css";
import { formatDateTime } from "@/utils/date.utils";
import { FiEdit, FiGlobe, FiLock, FiSliders, FiTrash2 } from "react-icons/fi";

export default function SystemSettingItemsTable({ items = [], onEdit, onDelete }) {
    if (!items || items.length === 0) {
        return (
            <div className={tableStyles.emptyTable}>
                <div className={tableStyles.emptyIcon}>
                    <FiSliders />
                </div>
                <p className={tableStyles.emptyText}>No custom system settings configured yet</p>
            </div>
        );
    }

    return (
        <div className={tableStyles.tableContainer}>
            <table className={tableStyles.dataTable}>
                <thead>
                    <tr>
                        <th>Key & Label</th>
                        <th>Group</th>
                        <th>Type</th>
                        <th>Value</th>
                        <th>Status</th>
                        <th>Updated</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((item) => (
                        <tr key={item.settingitem_id} className={tableStyles.tableRow}>
                            <td>
                                <div className={tableStyles.nameContainer}>
                                    <span className={tableStyles.mainName}>{item.label}</span>
                                    <span className={tableStyles.slugText}>{item.key}</span>
                                    {item.is_public && !item.is_secret && (
                                        <span className={tableStyles.versionBadge}>
                                            <FiGlobe style={{ display: "inline", marginRight: 4 }} />
                                            Public Bootstrap
                                        </span>
                                    )}
                                    {item.description && (
                                        <span className={tableStyles.subName} title={item.description}>
                                            {item.description}
                                        </span>
                                    )}
                                </div>
                            </td>
                            <td>
                                <span className={tableStyles.categoryBadge}>{item.group}</span>
                            </td>
                            <td>
                                <span className={tableStyles.versionBadge}>{item.value_type}</span>
                            </td>
                            <td>
                                <div className={tableStyles.nameContainer}>
                                    <span className={tableStyles.slugText}>
                                        {item.is_secret && <FiLock style={{ display: "inline", marginRight: 4 }} />}
                                        {item.display_value || "—"}
                                    </span>
                                </div>
                            </td>
                            <td>
                                <span
                                    className={`${tableStyles.statusBadge} ${
                                        item.is_active ? tableStyles.statusActive : tableStyles.statusInactive
                                    }`}
                                >
                                    {item.is_active ? "Active" : "Disabled"}
                                </span>
                            </td>
                            <td>
                                <span className={tableStyles.dateText}>
                                    {item.updated_at ? formatDateTime(item.updated_at) : "—"}
                                </span>
                            </td>
                            <td>
                                <div className={tableStyles.actionsContainer}>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className={tableStyles.iconButton}
                                        icon={<FiEdit />}
                                        title="Edit setting"
                                        onClick={() => onEdit?.(item)}
                                    />
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        className={tableStyles.iconButton}
                                        icon={<FiTrash2 />}
                                        title="Delete setting"
                                        onClick={() => onDelete?.(item)}
                                    />
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
