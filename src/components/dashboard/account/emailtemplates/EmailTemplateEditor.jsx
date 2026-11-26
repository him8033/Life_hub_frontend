'use client';

import { useState, useMemo } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    FiArrowLeft,
    FiMail,
    FiTrash2,
    FiStar,
    FiSave,
    FiCheck,
    FiAlertCircle,
} from 'react-icons/fi';
import FormInput from '@/components/common/forms/FormInput';
import RichTextEditor from '@/components/common/forms/RichTextEditor';
import Button from '@/components/common/buttons/Button';
import { useSnackbar } from '@/context/SnackbarContext';
import styles from '@/styles/dashboard/account/emailtemplates/EmailTemplateEditor.module.css';
import { editEmailTemplateSchema } from '@/lib/validations/dashboard/account/emailtemplates/emailTemplateValidation';

// Realistic sample values for live preview rendering
const SAMPLE_DATA = {
    user_name: 'John Doe',
    to_email: 'john.doe@example.com',
    otp_code: '482910',
    expiry_minutes: '10',
    app_name: 'Life Hub',
    verification_link: 'https://lifehub.example.com/verify?token=sample_token_xyz',
    reset_link: 'https://lifehub.example.com/reset?token=sample_token_xyz',
    password: 'TempPassword123!',
    old_status: 'Pending',
    new_status: 'Active',
    reason: 'Account verification completed',
    changed_by: 'Administrator (admin@lifehub.com)',
    changes_html: '<li>Email verified</li><li>Role updated to Member</li>',
    order_id: 'ORD-98214',
    tracking_no: 'TRK-9812491',
};

export default function EmailTemplateEditor({
    initialData = {},
    onSubmit,
    onBack,
    isLoading = false,
}) {
    const { showSnackbar } = useSnackbar();
    const [previewMode, setPreviewMode] = useState('sample'); // 'sample' or 'raw'
    const [copiedVar, setCopiedVar] = useState(null);

    const methods = useForm({
        resolver: zodResolver(editEmailTemplateSchema),
        defaultValues: {
            name: initialData.name || '',
            slug: initialData.slug || '',
            subject: initialData.subject || '',
            from_email: initialData.from_email || '',
            reply_to: initialData.reply_to || '',
            cc: initialData.cc || '',
            bcc: initialData.bcc || '',
            description: initialData.description || '',
            body: initialData.body || '<p>Hello {{user_name}},</p><p>Welcome to {{app_name}}!</p>',
            is_active: initialData.is_active ?? true,
        },
        mode: 'onChange',
        reValidateMode: 'onChange',
    });

    const {
        watch,
        setValue,
        getValues,
        handleSubmit,
        formState: { isSubmitting },
    } = methods;

    // Watch values for live preview & validation
    const watchedSubject = watch('subject') || '';
    const watchedBody = watch('body') || '';
    const watchedFromEmail = watch('from_email') || '';
    const watchedReplyTo = watch('reply_to') || '';
    const watchedCC = watch('cc') || '';
    const watchedName = watch('name') || '';

    // Show ONLY defined variables for this template
    const allVariables = useMemo(() => {
        const custom = Array.isArray(initialData.variables) ? initialData.variables : [];
        const required = Array.isArray(initialData.required_variables) ? initialData.required_variables : [];
        return Array.from(new Set([...required, ...custom]));
    }, [initialData.variables, initialData.required_variables]);

    const requiredVariables = useMemo(() => {
        return Array.isArray(initialData.required_variables) ? initialData.required_variables : [];
    }, [initialData.required_variables]);

    const optionalVariables = useMemo(() => {
        return allVariables.filter((v) => !requiredVariables.includes(v));
    }, [allVariables, requiredVariables]);

    // Check if a placeholder is included in subject or body
    const isVariableIncluded = (varName) => {
        if (!varName) return false;
        const regex = new RegExp(`\\{\\{\\s*${varName}\\s*\\}\\}`, 'i');
        return regex.test(`${watchedSubject} ${watchedBody}`);
    };

    // Determine missing required variables in real time
    const missingRequiredVars = useMemo(() => {
        return requiredVariables.filter((v) => !isVariableIncluded(v));
    }, [requiredVariables, watchedSubject, watchedBody]);

    // Insert placeholder into body
    const handleInsertPlaceholder = (varName) => {
        const placeholderTag = `{{${varName}}}`;
        const currentBody = getValues('body') || '';

        // If body already contains text, append with paragraph or spacing
        let updatedBody;
        if (currentBody.endsWith('</p>')) {
            updatedBody = currentBody.slice(0, -4) + ` ${placeholderTag}</p>`;
        } else {
            updatedBody = currentBody + ` ${placeholderTag}`;
        }

        setValue('body', updatedBody, { shouldDirty: true, shouldValidate: true });

        // Also copy to clipboard for user convenience
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(placeholderTag);
            setCopiedVar(varName);
            setTimeout(() => setCopiedVar(null), 2000);
        }

        showSnackbar(`Inserted ${placeholderTag} into message`, 'success', 2500);
    };

    // Render text with sample replacements
    const renderSampleText = (text) => {
        if (!text) return '';
        if (previewMode === 'raw') return text;
        return text.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
            return SAMPLE_DATA[key] !== undefined ? SAMPLE_DATA[key] : `[${key}]`;
        });
    };

    const renderedSubject = useMemo(() => {
        return renderSampleText(watchedSubject) || '(No Subject)';
    }, [watchedSubject, previewMode]);

    const renderedBody = useMemo(() => {
        if (!watchedBody) return '';
        return renderSampleText(watchedBody);
    }, [watchedBody, previewMode]);

    const senderInitial = useMemo(() => {
        if (watchedFromEmail && watchedFromEmail.trim()) {
            return watchedFromEmail.trim().charAt(0).toUpperCase();
        }
        return 'L';
    }, [watchedFromEmail]);

    const handleFormSubmit = async (formData) => {
        // Enforce required variables check before submission
        const currentSubject = formData.subject || getValues('subject') || '';
        const currentBody = formData.body || getValues('body') || '';
        const combined = `${currentSubject} ${currentBody}`;

        const missing = requiredVariables.filter((v) => {
            const regex = new RegExp(`\\{\\{\\s*${v}\\s*\\}\\}`, 'i');
            return !regex.test(combined);
        });

        if (missing.length > 0) {
            showSnackbar(
                `Cannot submit: The required variable(s) must be present in your email: ${missing.map((v) => `{{${v}}}`).join(', ')}`,
                'error',
                5000
            );
            return;
        }

        try {
            await onSubmit(formData);
        } catch (err) {
            console.error('Submit error:', err);
        }
    };

    return (
        <div className={styles.container}>
            {/* Top Navigation Bar */}
            <div className={styles.topBar}>
                <div className={styles.topBarLeft}>
                    <button type="button" onClick={onBack} className={styles.backButton}>
                        <FiArrowLeft />
                        Back to Templates
                    </button>
                    <div className={styles.pageHeading}>
                        <h1 className={styles.pageTitle}>
                            Edit Template: {initialData.name || watchedName}
                        </h1>
                        <p className={styles.pageSubtitle}>
                            Update template content on the left and preview the rendered email in real time on the right.
                        </p>
                    </div>
                </div>
            </div>

            {/* Split Screen: Form on Left, Live Preview on Right */}
            <div className={styles.splitLayout}>
                {/* ---------------- Left Side: Form ---------------- */}
                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit(handleFormSubmit)} className={styles.formCard}>
                        <div className={styles.formCardHeader}>
                            <h2 className={styles.formCardTitle}>Email Setup</h2>
                            <p className={styles.formCardSubtitle}>
                                Configure sender details, subject line, and HTML message body.
                            </p>
                        </div>

                        {/* Row 1: Name & Slug */}
                        <div className={styles.formGridTwo}>
                            <FormInput
                                name="name"
                                label="TEMPLATE NAME *"
                                placeholder="e.g., Welcome Email"
                                required
                            />
                            <FormInput
                                name="slug"
                                label="SLUG (KEY) *"
                                placeholder="e.g., welcome_email"
                                required
                                disabled
                                description="System identifier key (configured in backend)"
                            />
                        </div>

                        {/* Row 2: From Name & Reply To */}
                        <div className={styles.formGridTwo}>
                            <FormInput
                                name="from_email"
                                label="FROM NAME / EMAIL"
                                placeholder="e.g. Life Hub <noreply@lifehub.com>"
                                description="Leave empty for system default (EMAIL_FROM)"
                            />
                            <FormInput
                                name="reply_to"
                                label="REPLY TO"
                                placeholder="e.g. support@lifehub.com"
                            />
                        </div>

                        {/* Row 3: Subject */}
                        <FormInput
                            name="subject"
                            label="EMAIL SUBJECT *"
                            placeholder="e.g., Welcome to {{app_name}}, {{user_name}}!"
                            required
                        />

                        {/* Row 4: CC & BCC */}
                        <div className={styles.formGridTwo}>
                            <FormInput
                                name="cc"
                                label="EMAIL CC"
                                placeholder="e.g. audit@example.com, info@example.com"
                            />
                            <FormInput
                                name="bcc"
                                label="EMAIL BCC"
                                placeholder="e.g. archive@example.com"
                            />
                        </div>

                        {/* Row 5: Description */}
                        <FormInput
                            name="description"
                            label="DESCRIPTION"
                            placeholder="Describe when this email template is sent..."
                        />

                        {/* Placeholders helper section: Two types (Required & Optional) */}
                        <div className={styles.placeholdersSection}>
                            <div className={styles.placeholdersHeader}>
                                <h3 className={styles.placeholdersTitle}>Template Placeholders</h3>
                                <span className={styles.placeholdersHint}>
                                    Click any placeholder to insert into the email body
                                </span>
                            </div>

                            {allVariables.length === 0 ? (
                                <p className={styles.noVariablesNotice}>
                                    No dynamic placeholders defined for this template.
                                </p>
                            ) : (
                                <>
                                    {/* Type 1: Required Variables */}
                                    {requiredVariables.length > 0 && (
                                        <div className={styles.variablesGroup}>
                                            <div className={styles.variablesGroupHeader}>
                                                <h4 className={styles.variablesGroupTitle}>
                                                    Required Variables
                                                </h4>
                                                <span className={styles.requiredTag}>* Mandatory</span>
                                            </div>
                                            <div className={styles.placeholderChips}>
                                                {requiredVariables.map((v) => {
                                                    const included = isVariableIncluded(v);
                                                    return (
                                                        <button
                                                            key={v}
                                                            type="button"
                                                            className={
                                                                included
                                                                    ? styles.requiredChipIncluded
                                                                    : styles.requiredChipMissing
                                                                }
                                                            onClick={() => handleInsertPlaceholder(v)}
                                                            title={
                                                                included
                                                                    ? `Included in template. Click to re-insert {{${v}}}`
                                                                    : `Click to insert mandatory {{${v}}}`
                                                            }
                                                        >
                                                            {included ? (
                                                                <FiCheck />
                                                            ) : (
                                                                <span className={styles.chipPlus}>+</span>
                                                            )}
                                                            <span>{`{{${v}}}`}</span>
                                                            <span
                                                                className={`${styles.statusBadge} ${
                                                                    included
                                                                        ? styles.statusIncluded
                                                                        : styles.statusMissing
                                                                }`}
                                                            >
                                                                {included ? 'Included' : 'Missing'}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            {missingRequiredVars.length > 0 && (
                                                <div className={styles.missingAlertCallout}>
                                                    <FiAlertCircle className={styles.missingAlertIcon} />
                                                    <span>
                                                        Missing mandatory placeholder:{' '}
                                                        <strong>
                                                            {missingRequiredVars
                                                                .map((v) => `{{${v}}}`)
                                                                .join(', ')}
                                                        </strong>
                                                        . Please insert it into your subject or email message
                                                        to save this template.
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Type 2: Optional Variables */}
                                    {optionalVariables.length > 0 && (
                                        <div className={styles.variablesGroup}>
                                            <div className={styles.variablesGroupHeader}>
                                                <h4 className={styles.variablesGroupTitle}>
                                                    Optional Variables
                                                </h4>
                                                <span className={styles.optionalTag}>Optional</span>
                                            </div>
                                            <div className={styles.placeholderChips}>
                                                {optionalVariables.map((v) => (
                                                    <button
                                                        key={v}
                                                        type="button"
                                                        className={styles.chipButton}
                                                        onClick={() => handleInsertPlaceholder(v)}
                                                        title={`Insert {{${v}}} into message`}
                                                    >
                                                        <span className={styles.chipPlus}>+</span>
                                                        <span>{`{{${v}}}`}</span>
                                                        {copiedVar === v && (
                                                            <FiCheck
                                                                style={{
                                                                    color: 'var(--success)',
                                                                    marginLeft: '2px',
                                                                }}
                                                            />
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        {/* Rich Text Editor for Message Body */}
                        <div>
                            <RichTextEditor
                                name="body"
                                label="EMAIL MESSAGE *"
                                placeholder="Write the HTML email body..."
                                minHeight="240px"
                                maxHeight="460px"
                                enableHeadings={true}
                                enableLink={true}
                                enableUnderline={true}
                                enableStrike={true}
                                enableTextAlign={true}
                                enableTextColor={true}
                                enableHighlightColor={true}
                                enableClearFormat={true}
                            />
                        </div>

                        {/* Form Submit Actions */}
                        <div className={styles.formActions}>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onBack}
                                disabled={isSubmitting || isLoading}
                            >
                                Cancel
                            </Button>
                            <div className={styles.formActionsRight}>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    isLoading={isSubmitting || isLoading}
                                    icon={<FiSave />}
                                >
                                    Save Changes
                                </Button>
                            </div>
                        </div>
                    </form>
                </FormProvider>

                {/* ---------------- Right Side: Live Mock Inbox Preview ---------------- */}
                <div className={styles.previewSticky}>
                    <div className={styles.previewWindow}>
                        {/* Mock Email Toolbar */}
                        <div className={styles.previewTopToolbar}>
                            <div className={styles.inboxBtn}>
                                <FiArrowLeft />
                                <span>INBOX</span>
                            </div>
                            <div className={styles.previewToolbarIcons}>
                                <FiStar title="Star message" />
                                <FiMail title="Mark unread" />
                                <FiTrash2 title="Delete" />
                            </div>
                        </div>

                        {/* Mode Bar */}
                        <div className={styles.previewModeBar}>
                            <span>
                                Preview Mode: <strong>{previewMode === 'sample' ? 'Sample Data Substituted' : 'Raw Placeholders'}</strong>
                            </span>
                            <button
                                type="button"
                                className={styles.previewModeToggle}
                                onClick={() => setPreviewMode((m) => (m === 'sample' ? 'raw' : 'sample'))}
                            >
                                Switch to {previewMode === 'sample' ? 'Raw Placeholders' : 'Sample Data'}
                            </button>
                        </div>

                        {/* Subject Banner */}
                        <div className={styles.previewSubjectBox}>
                            <div className={styles.previewSubjectLabel}>Subject</div>
                            <div className={styles.previewSubjectText}>{renderedSubject}</div>
                        </div>

                        {/* Sender Info Row */}
                        <div className={styles.previewSenderRow}>
                            <div className={styles.senderAvatar}>{senderInitial}</div>
                            <div className={styles.senderInfo}>
                                <div className={styles.senderNameLine}>
                                    <span className={styles.senderName}>
                                        {watchedFromEmail || 'Life Hub Team <noreply@lifehub.com>'}
                                    </span>
                                    <span className={styles.previewTime}>Today at 10:45 AM</span>
                                </div>
                                <div className={styles.senderSubLine}>
                                    <span>To: <strong>john.doe@example.com</strong></span>
                                    {watchedReplyTo && (
                                        <span>• Reply-to: {watchedReplyTo}</span>
                                    )}
                                    {watchedCC && (
                                        <span>• CC: {watchedCC}</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Live Email Body Canvas */}
                        <div className={styles.previewBodyCanvas}>
                            {renderedBody ? (
                                <div dangerouslySetInnerHTML={{ __html: renderedBody }} />
                            ) : (
                                <div className={styles.emptyBodyNotice}>
                                    (Email body is empty. Type in the message editor on the left to see live preview here.)
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
