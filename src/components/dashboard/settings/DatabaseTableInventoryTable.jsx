"use client";

import tableStyles from "@/styles/common/TableStyles.module.css";
import { formatBytes } from "@/utils/storage.utils";
import { FiLayers } from "react-icons/fi";

export default function DatabaseTableInventoryTable({ tables = [], startIndex = 0 }) {
    if (!tables || tables.length === 0) {
        return (
            <div className={tableStyles.emptyTable}>
                <div className={tableStyles.emptyIcon}>
                    <FiLayers />
                </div>
                <p className={tableStyles.emptyText}>No matching database tables found</p>
            </div>
        );
    }

    return (
        <div className={tableStyles.tableContainer}>
            <table className={tableStyles.dataTable}>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Table Name</th>
                        <th>Rows</th>
                        <th>Size</th>
                    </tr>
                </thead>
                <tbody>
                    {tables.map((tbl, idx) => (
                        <tr key={tbl.table_name} className={tableStyles.tableRow}>
                            <td className={tableStyles.idCell}>
                                <span className={tableStyles.mutedText}>{startIndex + idx + 1}</span>
                            </td>
                            <td>
                                <span className={tableStyles.slugText}>{tbl.table_name}</span>
                            </td>
                            <td>
                                <span className={tableStyles.mainName}>
                                    {Number(tbl.row_count || 0).toLocaleString()}
                                </span>
                            </td>
                            <td>
                                <span className={tableStyles.mutedText}>
                                    {tbl.size_bytes ? formatBytes(tbl.size_bytes) : "—"}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
