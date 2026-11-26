'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiMail, FiSend } from 'react-icons/fi';
import EmailTemplateTable from '@/components/dashboard/account/emailtemplates/EmailTemplateTable';
import TableLayout from '@/components/common/table/TableLayout';
import {
    useGetEmailTemplateListQuery,
    useTestSendEmailTemplateMutation,
} from '@/services/api/dashboard/account/emailtemplates/emailTemplateApi';
import { useModal } from '@/context/ModalContext';
import { useSnackbar } from '@/context/SnackbarContext';
import Loader from '@/components/common/Loader';
import ErrorState from '@/components/common/ErrorState';
import styles from '@/styles/common/CommonListing.module.css';
import { testSendEmailSchema } from '@/lib/validations/dashboard/account/emailtemplates/emailTemplateValidation';
import { extractErrorMessage } from '@/utils/errorHandler';

export default function EmailTemplatesPage() {
    const router = useRouter();
    const showModal = useModal();
    const { showSnackbar } = useSnackbar();

    // ---------- Mutations ----------
    const [testSendEmailTemplate] = useTestSendEmailTemplateMutation();

    // ---------- Search / pagination ----------
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [ordering, setOrdering] = useState('name');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // ---------- API ----------
    const { data, error, isLoading, isFetching, refetch } = useGetEmailTemplateListQuery({
        page: currentPage,
        page_size: pageSize,
        ordering,
        search: debouncedSearch,
    });

    // ---------- Debounce search ----------
    useEffect(() => {
        const t = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setCurrentPage(1);
        }, 400);
        return () => clearTimeout(t);
    }, [searchTerm]);

    const handleClearFilters = () => {
        setSearchTerm('');
        setDebouncedSearch('');
        setOrdering('name');
        setCurrentPage(1);
    };

    /* ============================================================
       1. NAVIGATE TO EDIT SETUP FORM (LIVE PREVIEW INCLUDED)
    ============================================================ */
    const handleEditTemplate = (template) => {
        router.push(`/dashboard/account/emailtemplates/edit/${template.emailtemplate_id}`);
    };

    /* ============================================================
       2. TEST SEND EMAIL MODAL
    ============================================================ */
    const handleTestSendTemplate = (template) => {
        showModal({
            title: 'Send Test Email',
            subtitle: `Test dispatch for "${template.name}"`,
            subtitleLabel: 'Email Dispatch Test',
            icon: <FiSend />,
            submitText: 'Send Email Now',
            size: 'md',
            defaultValues: {
                to_email: '',
            },
            fields: [
                {
                    name: 'to_email',
                    label: 'Recipient Email Address',
                    placeholder: 'e.g., admin@example.com',
                    required: true,
                    description: 'A test email will be sent with sample placeholder data.',
                },
            ],
            schema: testSendEmailSchema,
            onSubmit: async (formData) => {
                try {
                    const res = await testSendEmailTemplate({
                        emailtemplate_id: template.emailtemplate_id,
                        data: { to_email: formData.to_email },
                    }).unwrap();
                    showSnackbar(res.message || `Test email sent to ${formData.to_email}`, 'success', 5000);
                } catch (err) {
                    const msg = extractErrorMessage(err, 'Failed to send test email');
                    showSnackbar(msg, 'error', 5000);
                    throw err;
                }
            },
        });
    };

    /* ============================================================
       Pagination
    ============================================================ */
    const emailTemplatesList = data?.data?.results || data?.results || [];
    const totalCount = data?.data?.count || data?.count || 0;
    const totalPages = Math.ceil(totalCount / pageSize) || 1;

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handlePageSizeChange = (newSize) => {
        setPageSize(newSize);
        setCurrentPage(1);
    };

    if (isLoading && !data) {
        return (
            <div className={styles.loadingContainer}>
                <Loader text="Loading email templates..." />
            </div>
        );
    }

    if (error && !data) {
        return (
            <ErrorState
                title="Error Loading Templates"
                message="Unable to fetch email templates. Please try again."
                errorType="error"
                onRetry={() => refetch()}
                retryMsg="Refresh"
            />
        );
    }

    return (
        <div className={styles.pageContainer}>
            <div className={styles.pageHeader}>
                <div className={styles.pageTitleWrapper}>
                    <FiMail className={styles.pageIcon} />
                    <div>
                        <h1 className={styles.pageTitle}>Email Template Management</h1>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0 0' }}>
                            Select any system email template to update its subject, headers, and body content.
                        </p>
                    </div>
                </div>
            </div>

            <TableLayout
                headerProps={{
                    searchTerm,
                    setSearchTerm,
                    filters: [],
                    activeFilterCount: 0,
                    onClearFilters: handleClearFilters,
                    placeholder: 'Search by template name, slug, or subject...',
                    size: 'md',
                    showFilterButton: false,
                }}
                paginationProps={{
                    dataLength: emailTemplatesList.length,
                    totalCount,
                    currentPage,
                    totalPages,
                    pageSize,
                    onPageChange: handlePageChange,
                    onPageSizeChange: handlePageSizeChange,
                    isFetching,
                }}
            >
                <EmailTemplateTable
                    templates={emailTemplatesList}
                    onTestSend={handleTestSendTemplate}
                    onEdit={handleEditTemplate}
                    isLoading={isFetching}
                />
            </TableLayout>

            {isFetching && emailTemplatesList.length > 0 && (
                <div className={styles.loadingOverlay}>
                    <Loader text="Loading..." />
                </div>
            )}
        </div>
    );
}
