'use client';

import { useParams, useRouter } from 'next/navigation';
import {
    useGetEmailTemplateDetailQuery,
    useEditEmailTemplateMutation,
} from '@/services/api/dashboard/account/emailtemplates/emailTemplateApi';
import EmailTemplateEditor from '@/components/dashboard/account/emailtemplates/EmailTemplateEditor';
import Loader from '@/components/common/Loader';
import ErrorState from '@/components/common/ErrorState';
import { useSnackbar } from '@/context/SnackbarContext';
import { ROUTES } from '@/routes/routes.constants';
import { extractErrorMessage } from '@/utils/errorHandler';

export default function EditEmailTemplatePage() {
    const params = useParams();
    const router = useRouter();
    const { showSnackbar } = useSnackbar();

    const templateId = params?.id;

    const { data, isLoading, isError, refetch } = useGetEmailTemplateDetailQuery(templateId, {
        skip: !templateId,
    });

    const [editEmailTemplate, { isLoading: isUpdating }] = useEditEmailTemplateMutation();

    const handleBack = () => {
        router.push(ROUTES.DASHBOARD.ACCOUNT.EMAILTEMPLATES);
    };

    const handleSubmit = async (formData) => {
        try {
            const res = await editEmailTemplate({
                emailtemplate_id: templateId,
                data: formData,
            }).unwrap();
            showSnackbar(res.message || 'Email template updated successfully', 'success', 5000);
            router.push(ROUTES.DASHBOARD.ACCOUNT.EMAILTEMPLATES);
        } catch (err) {
            const msg = extractErrorMessage(err, 'Failed to update email template');
            showSnackbar(msg, 'error', 5000);
            throw err;
        }
    };

    if (isLoading) {
        return (
            <div style={{ padding: '4rem 1rem', display: 'flex', justifyContent: 'center' }}>
                <Loader text="Loading template details..." />
            </div>
        );
    }

    if (isError || !data?.data) {
        return (
            <div style={{ padding: '2rem' }}>
                <ErrorState
                    title="Template Not Found"
                    message="Unable to load this email template. It may have been removed."
                    errorType="error"
                    onRetry={() => refetch()}
                    retryMsg="Retry"
                />
            </div>
        );
    }

    return (
        <EmailTemplateEditor
            initialData={data.data}
            isEdit={true}
            onSubmit={handleSubmit}
            onBack={handleBack}
            isLoading={isUpdating}
        />
    );
}
