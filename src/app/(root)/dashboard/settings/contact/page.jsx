"use client";

import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FiPhone, FiSave } from "react-icons/fi";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import {
    ContactUsLivePreview,
    SettingsSectionShell,
} from "@/components/dashboard/settings";
import { useProjectVariablesSection } from "@/components/dashboard/settings/useProjectVariablesSection";
import { extractErrorMessage } from "@/utils/errorHandler";
import { DEFAULT_SITE_BOOTSTRAP } from "@/lib/defaultSiteBootstrap";
import { projectVariablesSchema } from "@/lib/validations/dashboard/settings/settingsValidation";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

const DEF_VARS = DEFAULT_SITE_BOOTSTRAP.public_variables;

const contactSchema = z.object({
    support_email: projectVariablesSchema.shape.support_email,
    contact_email: projectVariablesSchema.shape.contact_email,
    contact_phone: projectVariablesSchema.shape.contact_phone,
    contact_address: projectVariablesSchema.shape.contact_address,
    contact_city: projectVariablesSchema.shape.contact_city,
    business_hours: projectVariablesSchema.shape.business_hours,
    support_response_sla: projectVariablesSchema.shape.support_response_sla,
});

export default function ContactSettingsPage() {
    const {
        configData,
        serverVars,
        pvError,
        pvLoading,
        refetchPv,
        isSaving,
        isRefreshingCache,
        lastWebhookStatus,
        saveSection,
        handleRefreshPublicCache,
    } = useProjectVariablesSection();

    const methods = useForm({
        resolver: zodResolver(contactSchema),
        mode: "onChange",
        reValidateMode: "onChange",
        defaultValues: {
            support_email: "",
            contact_email: "",
            contact_phone: DEF_VARS.contact_phone,
            contact_address: DEF_VARS.contact_address,
            contact_city: DEF_VARS.contact_city,
            business_hours: DEF_VARS.business_hours,
            support_response_sla: DEF_VARS.support_response_sla,
        },
    });

    useEffect(() => {
        if (!configData) return;
        const v = (key, fallback = "") =>
            serverVars[key] !== undefined && serverVars[key] !== null ? serverVars[key] : fallback;
        methods.reset({
            support_email: configData.support_email || "",
            contact_email: configData.contact_email || "",
            contact_phone: v("contact_phone", DEF_VARS.contact_phone),
            contact_address: v("contact_address", DEF_VARS.contact_address),
            contact_city: v("contact_city", DEF_VARS.contact_city),
            business_hours: v("business_hours", DEF_VARS.business_hours),
            support_response_sla: v("support_response_sla", DEF_VARS.support_response_sla),
        });
    }, [configData, serverVars, methods]);

    const watched = methods.watch();

    const onSubmit = async (formData) => {
        await saveSection(
            {
                support_email: formData.support_email || "",
                contact_email: formData.contact_email || "",
                variables: {
                    contact_phone: formData.contact_phone || "",
                    contact_address: formData.contact_address || "",
                    contact_city: formData.contact_city || "",
                    business_hours: formData.business_hours || "",
                    support_response_sla: formData.support_response_sla || "",
                },
            },
            "Contact Us details saved and synced."
        );
    };

    if (pvLoading && !configData) return <Loader text="Loading contact details..." />;
    if (pvError && !configData) {
        return (
            <ErrorState
                message={extractErrorMessage(pvError, "Unable to fetch contact details.")}
                errorType="error"
                onRetry={() => refetchPv()}
                retryMsg="Refresh"
            />
        );
    }

    return (
        <SettingsSectionShell
            icon={FiPhone}
            title="Contact Us Details"
            subtitle="Manage public support emails, phone number, office address, business hours, and response SLA shown in Footer and /contact."
            configData={configData}
            isRefreshing={isRefreshingCache}
            onRefreshCache={handleRefreshPublicCache}
            lastWebhookStatus={lastWebhookStatus}
        >
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)} className={settingsStyles.previewTwoColLayout}>
                    <div className="space-y-4">
                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>Emails &amp; Phone</h2>
                            <div className={settingsStyles.formGridTwo}>
                                <FormInput name="support_email" label="Support Email" type="email" placeholder="support@example.com" />
                                <FormInput name="contact_email" label="General / Contact Email" type="email" placeholder="info@example.com" />
                            </div>
                            <FormInput name="contact_phone" label="Contact Phone" placeholder="+91 98765 43210" />
                        </div>

                        <div className={settingsStyles.panelCard}>
                            <h2 className={settingsStyles.panelTitle}>Office Address &amp; Hours</h2>
                            <div className={settingsStyles.formGridTwo}>
                                <FormInput name="contact_address" label="Street Address" placeholder="123 Travel Street, Connaught Place" />
                                <FormInput name="contact_city" label="City, State & PIN" placeholder="New Delhi - 110001, India" />
                                <FormInput name="business_hours" label="Business Hours" placeholder="Mon - Fri: 9:00 AM - 6:00 PM IST" />
                                <FormInput name="support_response_sla" label="Response SLA Badge" placeholder="< 24h" description="Shown inside the /contact hero stats" />
                            </div>

                            <div className={settingsStyles.cardFooterRow}>
                                <span className={settingsStyles.sectionHint}>
                                    Displayed on both the global Footer and the /contact page.
                                </span>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    icon={<FiSave />}
                                    isLoading={isSaving}
                                    loadingText="Saving..."
                                >
                                    Save Contact Details
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className={settingsStyles.previewStickyCol}>
                        <ContactUsLivePreview
                            siteName={configData?.site_name || "LifeHub"}
                            supportEmail={watched.support_email}
                            contactEmail={watched.contact_email}
                            contactPhone={watched.contact_phone}
                            contactAddress={watched.contact_address}
                            contactCity={watched.contact_city}
                            businessHours={watched.business_hours}
                            responseSla={watched.support_response_sla}
                        />
                    </div>
                </form>
            </FormProvider>
        </SettingsSectionShell>
    );
}
