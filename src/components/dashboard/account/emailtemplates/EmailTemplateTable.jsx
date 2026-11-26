'use client';

import tableStyles from '@/styles/common/TableStyles.module.css';
import { formatDateTime } from '@/utils/date.utils';
import Button from '@/components/common/buttons/Button';
import { FaEdit } from 'react-icons/fa';
import { FiSend, FiMail } from 'react-icons/fi';

export default function EmailTemplateTable({
    templates,
    onTestSend,
    onEdit,
    isLoading = false,
}) {
    if (!templates || templates.length === 0) {
        return (
            <div className={tableStyles.emptyTable}>
                <div className={tableStyles.emptyIcon}>
                    <FiMail style={{ fontSize: '2.5rem', color: 'var(--text-tertiary)' }} />
                </div>
                <p className={tableStyles.emptyText}>No email templates found</p>
            </div>
        );
    }

    return (
        <div className={tableStyles.tableContainer}>
            <table className={tableStyles.dataTable}>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Template</th>
                        <th>Subject</th>
                        <th>Sender / CC</th>
                        <th>Updated</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {templates.map((template) => (
                        <tr key={template.emailtemplate_id} className={tableStyles.tableRow}>
                            <td className={tableStyles.idCell}>
                                <span className={tableStyles.idBadge}>{template.emailtemplate_id || 'N/A'}</span>
                            </td>
                            <td>
                                <div className={tableStyles.nameContainer}>
                                    <div className={tableStyles.mainName}>{template.name}</div>
                                    <div className={tableStyles.subName}>
                                        <code style={{ fontSize: '0.8rem', color: 'var(--color-primary-600)' }}>
                                            {template.slug}
                                        </code>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <span
                                    className={tableStyles.mainName}
                                    style={{
                                        maxWidth: '280px',
                                        display: 'inline-block',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}
                                    title={template.subject}
                                >
                                    {template.subject}
                                </span>
                            </td>
                            <td>
                                <div style={{ fontSize: '0.8125rem' }}>
                                    <div style={{ color: 'var(--text-secondary)' }}>
                                        {template.from_email || <span style={{ color: 'var(--text-tertiary)' }}>System default</span>}
                                    </div>
                                    {template.cc && (
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>
                                            CC: {template.cc}
                                        </div>
                                    )}
                                </div>
                            </td>
                            <td>
                                <span className={tableStyles.dateText}>
                                    {template.updated_at ? formatDateTime(template.updated_at) : '—'}
                                </span>
                            </td>
                            <td>
                                <div className={tableStyles.actionsContainer}>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        icon={<FiSend />}
                                        onClick={() => !isLoading && onTestSend(template)}
                                        disabled={isLoading}
                                        className={tableStyles.iconButton}
                                        title="Send Test Email"
                                    />
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        icon={<FaEdit />}
                                        onClick={() => !isLoading && onEdit(template)}
                                        disabled={isLoading}
                                        className={tableStyles.iconButton}
                                        title="Edit Template"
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
