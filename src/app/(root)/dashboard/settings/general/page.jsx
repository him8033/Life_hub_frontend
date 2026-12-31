"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    FiArrowLeft,
    FiDatabase,
    FiEdit,
    FiPlus,
    FiSave,
    FiSettings,
    FiShield,
    FiSliders,
} from "react-icons/fi";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import FormSelect from "@/components/common/forms/FormSelect";
import FormTextarea from "@/components/common/forms/FormTextarea";
import FormCheckbox from "@/components/common/forms/FormCheckbox";
import TableLayout from "@/components/common/table/TableLayout";
import { SystemSettingItemsTable } from "@/components/dashboard/settings";
import {
    useCreateSystemSettingItemMutation,
    useDeleteSystemSettingItemMutation,
    useEditSystemSettingItemMutation,
    useGetGlobalSystemSettingsQuery,
    useGetSystemSettingItemsQuery,
    useUpdateGlobalSystemSettingsMutation,
} from "@/services/api/dashboard/settings/settingsApi";
import { useModal } from "@/context/ModalContext";
import { useConfirm } from "@/context/ConfirmContext";
import { useSnackbar } from "@/context/SnackbarContext";
import { extractErrorMessage } from "@/utils/errorHandler";
import { parseCommaSeparatedList } from "@/utils/storage.utils";
import {
    globalSystemSettingSchema,
    systemSettingItemSchema,
} from "@/lib/validations/dashboard/settings/settingsValidation";
import { ROUTES } from "@/routes/routes.constants";
import listingStyles from "@/styles/common/CommonListing.module.css";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

const GROUP_OPTIONS = [
    { value: "general", label: "General" },
    { value: "database", label: "Database" },
    { value: "security", label: "Security" },
    { value: "notifications", label: "Notifications" },
    { value: "features", label: "Feature Flags" },
];

const VALUE_TYPE_OPTIONS = [
    { value: "string", label: "String" },
    { value: "integer", label: "Integer" },
    { value: "boolean", label: "Boolean" },
    { value: "json", label: "JSON" },
];

const POLL_INTERVAL_PRESETS = [
    { value: "5", label: "Every 5 seconds (Fast updates)" },
    { value: "10", label: "Every 10 seconds (Recommended)" },
    { value: "15", label: "Every 15 seconds" },
    { value: "30", label: "Every 30 seconds (Low API traffic)" },
    { value: "60", label: "Every 60 seconds (Minimal traffic)" },
    { value: "120", label: "Every 120 seconds (2 minutes)" },
];

const SETTING_ITEM_FIELDS = [
    {
        name: "label",
        label: "Setting Label",
        placeholder: "e.g. Enable AI Travel Assistant",
        required: true,
    },
    {
        name: "key",
        label: "Unique Key",
        placeholder: "e.g. features_enable_ai_assist",
        required: true,
        description: "Lowercase letters, numbers, hyphens, or underscores",
    },
    {
        name: "group",
        label: "Group",
        type: "select",
        options: GROUP_OPTIONS,
        emptyOption: false,
        required: true,
    },
    {
        name: "value_type",
        label: "Value Type",
        type: "select",
        options: VALUE_TYPE_OPTIONS,
        emptyOption: false,
        required: true,
    },
    {
        name: "value",
        label: "Value",
        placeholder: "Enter setting value (e.g. true, 25, JSON, or secret)",
    },
    {
        name: "description",
        label: "Description",
        type: "textarea",
        rows: 2,
        placeholder: "Optional note explaining how this setting is used",
    },
    {
        name: "is_secret",
        label: "Encrypt & Mask Value (Secret)",
        type: "checkbox",
    },
    {
        name: "is_active",
        label: "Setting Active",
        type: "checkbox",
    },
];

export default function GeneralSettingsPage() {
    const showModal = useModal();
    const confirm = useConfirm();
    const { showSnackbar } = useSnackbar();

    const {
        data: configRes,
        error: configError,
        isLoading: configLoading,
        refetch: refetchConfig,
    } = useGetGlobalSystemSettingsQuery();

    const [searchTerm, setSearchTerm] = useState("");
    const [groupFilter, setGroupFilter] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const {
        data: itemsRes,
        isFetching: itemsFetching,
        refetch: refetchItems,
    } = useGetSystemSettingItemsQuery({
        search: searchTerm,
        group: groupFilter,
        page,
        page_size: pageSize,
    });

    const [updateConfig, { isLoading: isSaving }] = useUpdateGlobalSystemSettingsMutation();
    const [createItem] = useCreateSystemSettingItemMutation();
    const [editItem] = useEditSystemSettingItemMutation();
    const [deleteItem] = useDeleteSystemSettingItemMutation();

    const configData = configRes?.data;
    const items = itemsRes?.data?.results || [];
    const totalItems = itemsRes?.data?.count ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    const methods = useForm({
        resolver: zodResolver(globalSystemSettingSchema),
        mode: "onChange",
        reValidateMode: "onChange",
        defaultValues: {
            site_name: "Life Hub",
            site_tagline: "",
            support_email: "",
            contact_email: "",
            maintenance_mode: false,
            maintenance_message: "",
            allow_new_registrations: true,
            allow_social_login: true,
            backup_filename_prefix: "lifehub_db",
            backup_retention_days: 30,
            exclude_sessions_by_default: true,
            excluded_tables_text: "",
            backup_notify_email: "",
            backup_status_poll_interval_seconds: "10",
            common_bucket_path: "",
        },
    });

    useEffect(() => {
        if (configData) {
            methods.reset({
                site_name: configData.site_name || "Life Hub",
                site_tagline: configData.site_tagline || "",
                support_email: configData.support_email || "",
                contact_email: configData.contact_email || "",
                maintenance_mode: !!configData.maintenance_mode,
                maintenance_message: configData.maintenance_message || "",
                allow_new_registrations: configData.allow_new_registrations !== false,
                allow_social_login: configData.allow_social_login !== false,
                backup_filename_prefix: configData.backup_filename_prefix || "lifehub_db",
                backup_retention_days: configData.backup_retention_days ?? 30,
                exclude_sessions_by_default: configData.exclude_sessions_by_default !== false,
                excluded_tables_text: (configData.excluded_tables || []).join(", "),
                backup_notify_email: configData.backup_notify_email || "",
                backup_status_poll_interval_seconds: String(
                    configData.backup_status_poll_interval_seconds ?? 10
                ),
                common_bucket_path: configData.common_bucket_path || "",
            });
        }
    }, [configData, methods]);

    const currentPollSeconds = Number(configData?.backup_status_poll_interval_seconds ?? 10);
    const pollIntervalOptions = POLL_INTERVAL_PRESETS.some(
        (opt) => Number(opt.value) === currentPollSeconds
    )
        ? POLL_INTERVAL_PRESETS
        : [
              ...POLL_INTERVAL_PRESETS,
              {
                  value: String(currentPollSeconds),
                  label: `Every ${currentPollSeconds} seconds (Custom)`,
              },
          ].sort((a, b) => Number(a.value) - Number(b.value));

    const handleSaveConfig = async (formData) => {
        try {
            const payload = {
                site_name: formData.site_name,
                site_tagline: formData.site_tagline,
                support_email: formData.support_email,
                contact_email: formData.contact_email,
                maintenance_mode: !!formData.maintenance_mode,
                maintenance_message: formData.maintenance_message,
                allow_new_registrations: !!formData.allow_new_registrations,
                allow_social_login: !!formData.allow_social_login,
                backup_filename_prefix: formData.backup_filename_prefix,
                backup_retention_days: Number(formData.backup_retention_days),
                exclude_sessions_by_default: !!formData.exclude_sessions_by_default,
                excluded_tables: parseCommaSeparatedList(formData.excluded_tables_text, false),
                backup_notify_email: formData.backup_notify_email,
                backup_status_poll_interval_seconds: Number(
                    formData.backup_status_poll_interval_seconds
                ),
                common_bucket_path: (formData.common_bucket_path || "").trim().replace(/\/+$/, ""),
            };
            const res = await updateConfig(payload).unwrap();
            showSnackbar(res.message || "Platform settings updated successfully", "success", 5000);
            refetchConfig();
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Failed to update settings"), "error", 6000);
        }
    };

    const handleCreateItem = () => {
        showModal({
            title: "Add Custom System Setting",
            subtitle: "Store typed or encrypted platform parameters without migrations",
            icon: <FiPlus />,
            submitText: "Create Setting",
            size: "md",
            defaultValues: {
                label: "",
                key: "",
                group: "general",
                value_type: "string",
                value: "",
                description: "",
                is_secret: false,
                is_active: true,
            },
            fields: SETTING_ITEM_FIELDS,
            schema: systemSettingItemSchema,
            onSubmit: async (formData) => {
                try {
                    const res = await createItem(formData).unwrap();
                    showSnackbar(res.message || "Setting created", "success", 4000);
                    refetchItems();
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Failed to create setting"), "error", 5000);
                    throw err;
                }
            },
        });
    };

    const handleEditItem = (item) => {
        showModal({
            title: `Edit Setting: ${item.label}`,
            subtitle: `Key: ${item.key} • Group: ${item.group}`,
            icon: <FiEdit />,
            submitText: "Save Changes",
            size: "md",
            defaultValues: {
                label: item.label || "",
                key: item.key || "",
                group: item.group || "general",
                value_type: item.value_type || "string",
                value: item.display_value || "",
                description: item.description || "",
                is_secret: !!item.is_secret,
                is_active: item.is_active !== false,
            },
            fields: SETTING_ITEM_FIELDS,
            schema: systemSettingItemSchema,
            onSubmit: async (formData) => {
                try {
                    const res = await editItem({
                        settingitem_id: item.settingitem_id,
                        data: formData,
                    }).unwrap();
                    showSnackbar(res.message || "Setting updated", "success", 4000);
                    refetchItems();
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Failed to update setting"), "error", 5000);
                    throw err;
                }
            },
        });
    };

    const handleDeleteItem = async (item) => {
        const ok = await confirm({
            title: "Delete System Setting",
            message: `Delete '${item.key}' (${item.label}) permanently?`,
            confirmText: "Delete",
            type: "danger",
        });
        if (!ok) return;

        try {
            const res = await deleteItem(item.settingitem_id).unwrap();
            showSnackbar(res.message || "Setting deleted", "success", 4000);
            refetchItems();
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Failed to delete setting"), "error", 5000);
        }
    };

    if (configLoading && !configData) {
        return <Loader text="Loading general system settings..." />;
    }

    if (configError && !configData) {
        return (
            <ErrorState
                message={extractErrorMessage(configError, "Unable to fetch system settings.")}
                errorType="error"
                onRetry={() => refetchConfig()}
                retryMsg="Refresh"
            />
        );
    }

    return (
        <div className={listingStyles.pageContainer}>
            <div className={listingStyles.pageHeader}>
                <div className={listingStyles.pageTitleWrapper}>
                    <FiSettings className={listingStyles.pageIcon} />
                    <div>
                        <h1 className={listingStyles.pageTitle}>General Settings</h1>
                        <p className={settingsStyles.sectionHint}>
                            Configure global platform behavior, backup policy defaults, notification email, and dynamic key-value parameters.
                        </p>
                    </div>
                </div>
                <div className={settingsStyles.headerActions}>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.HOME}>
                        <Button variant="outline" icon={<FiArrowLeft />}>
                            All Settings
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.DATABASE}>
                        <Button variant="primary" icon={<FiDatabase />}>
                            Database Backup & Migration
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.STORAGE.SECURITY}>
                        <Button variant="outline" icon={<FiShield />}>
                            Storage Security
                        </Button>
                    </Link>
                </div>
            </div>

            <div className={settingsStyles.panelCard} style={{ marginBottom: "var(--spacing-unit-6)" }}>
                <div className={settingsStyles.panelHeader}>
                    <h2 className={settingsStyles.panelTitle}>
                        <FiSliders /> Global Platform & Backup Configuration
                    </h2>
                    {configData?.updated_by_email && (
                        <span className={settingsStyles.sectionHint}>
                            Last updated by {configData.updated_by_email}
                        </span>
                    )}
                </div>

                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(handleSaveConfig)} className="space-y-4">
                        <div className={settingsStyles.formGridTwo}>
                            <FormInput
                                name="site_name"
                                label="Platform Name"
                                placeholder="Life Hub"
                                required
                            />
                            <FormInput
                                name="site_tagline"
                                label="Platform Tagline"
                                placeholder="Short platform tagline"
                            />
                        </div>

                        <div className={settingsStyles.formGridTwo}>
                            <FormInput
                                name="support_email"
                                label="Support Email"
                                type="email"
                                placeholder="support@example.com"
                            />
                            <FormInput
                                name="contact_email"
                                label="Contact Email"
                                type="email"
                                placeholder="contact@example.com"
                            />
                        </div>

                        <FormInput
                            name="common_bucket_path"
                            label="Common Bucket Path ($bucket_path)"
                            placeholder="https://example.supabase.co/storage/v1/object/public/LifeHub"
                            description="Base bucket or CDN URL substituted automatically wherever a TravelSpot image uses $bucket_path/..."
                        />

                        <div className={settingsStyles.formGridTwo}>
                            <div className={settingsStyles.sectionBox}>
                                <h3 className={settingsStyles.sectionSubTitle}>Access & Maintenance Controls</h3>
                                <FormCheckbox
                                    name="maintenance_mode"
                                    label="Enable Maintenance Mode Banner"
                                />
                                <FormCheckbox
                                    name="allow_new_registrations"
                                    label="Allow New User Registrations"
                                />
                                <FormCheckbox
                                    name="allow_social_login"
                                    label="Allow Google / GitHub Social Login"
                                />
                                <FormTextarea
                                    name="maintenance_message"
                                    label="Maintenance Notice Message"
                                    rows={2}
                                    placeholder="Message shown during maintenance"
                                />
                            </div>

                            <div className={settingsStyles.sectionBox}>
                                <h3 className={settingsStyles.sectionSubTitle}>Database Backup Defaults</h3>
                                <div className={settingsStyles.formGridTwo}>
                                    <FormInput
                                        name="backup_filename_prefix"
                                        label="Backup File Prefix"
                                        placeholder="lifehub_db"
                                        required
                                    />
                                    <FormInput
                                        name="backup_retention_days"
                                        label="Retention Policy (Days)"
                                        type="number"
                                        required
                                    />
                                </div>
                                <FormInput
                                    name="backup_notify_email"
                                    label="Backup Notification Email (Optional)"
                                    type="email"
                                    placeholder="admin@example.com"
                                    description="Receives email alerts when backup export, restore, or clone completes or fails"
                                />
                                <FormSelect
                                    name="backup_status_poll_interval_seconds"
                                    label="Status Check Interval"
                                    options={pollIntervalOptions}
                                    emptyOption={false}
                                    required
                                    description="Interval for polling background restore/clone progress (default: 10s)"
                                />
                                <FormInput
                                    name="excluded_tables_text"
                                    label="Default Excluded Tables (Comma-separated)"
                                    placeholder="e.g. django_session"
                                    description="django_migrations is always protected and included"
                                />
                                <FormCheckbox
                                    name="exclude_sessions_by_default"
                                    label="Exclude transient django_session rows by default"
                                />
                            </div>
                        </div>

                        <div className={settingsStyles.actionRow}>
                            <Button
                                type="submit"
                                variant="primary"
                                icon={<FiSave />}
                                isLoading={isSaving}
                                loadingText="Saving..."
                            >
                                Save Platform Settings
                            </Button>
                        </div>
                    </form>
                </FormProvider>
            </div>

            <div className={settingsStyles.panelCard}>
                <div className={settingsStyles.panelHeader}>
                    <div>
                        <h2 className={settingsStyles.panelTitle}>
                            <FiSliders /> Custom System Settings ({totalItems})
                        </h2>
                        <p className={settingsStyles.sectionHint}>
                            Add flexible feature flags, limits, or encrypted secrets across modules.
                        </p>
                    </div>
                    <Button variant="primary" icon={<FiPlus />} onClick={handleCreateItem}>
                        Add Setting
                    </Button>
                </div>

                <TableLayout
                    headerProps={{
                        searchTerm,
                        setSearchTerm: (val) => {
                            setSearchTerm(val);
                            setPage(1);
                        },
                        placeholder: "Search by key, label, or description...",
                        filters: [
                            {
                                label: "Group",
                                value: groupFilter,
                                onChange: (val) => {
                                    setGroupFilter(val);
                                    setPage(1);
                                },
                                options: [{ value: "", label: "All Groups" }, ...GROUP_OPTIONS],
                            },
                        ],
                        activeFilterCount: [searchTerm, groupFilter].filter(Boolean).length,
                        onClearFilters: () => {
                            setSearchTerm("");
                            setGroupFilter("");
                            setPage(1);
                        },
                    }}
                    paginationProps={{
                        dataLength: items.length,
                        totalCount: totalItems,
                        currentPage: page,
                        totalPages,
                        pageSize,
                        onPageChange: setPage,
                        onPageSizeChange: (nextSize) => {
                            setPageSize(nextSize);
                            setPage(1);
                        },
                        isFetching: itemsFetching,
                    }}
                >
                    <SystemSettingItemsTable
                        items={items}
                        onEdit={handleEditItem}
                        onDelete={handleDeleteItem}
                    />
                </TableLayout>
            </div>
        </div>
    );
}
