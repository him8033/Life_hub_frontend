"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    FiArchive,
    FiBookOpen,
    FiFile,
    FiHardDrive,
    FiLayers,
    FiPlus,
    FiSave,
    FiShield,
} from "react-icons/fi";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import FormTextarea from "@/components/common/forms/FormTextarea";
import FormCheckbox from "@/components/common/forms/FormCheckbox";
import TableLayout from "@/components/common/table/TableLayout";
import { StorageBackupTable, ProviderSetupGuidePanel } from "@/components/dashboard/storage";
import {
    useCreateStorageModeMutation,
    useGetGlobalStorageConfigQuery,
    useGetStorageBackupsQuery,
    useGetStorageModesQuery,
    useGetStorageProvidersQuery,
    useUpdateGlobalStorageConfigMutation,
} from "@/services/api/dashboard/storage/storageApi";
import { useModal } from "@/context/ModalContext";
import { useSnackbar } from "@/context/SnackbarContext";
import { extractErrorMessage } from "@/utils/errorHandler";
import { BADGE_VARIANT_OPTIONS, parseCommaSeparatedList } from "@/utils/storage.utils";
import {
    createStorageModeSchema,
    globalStorageConfigSchema,
} from "@/lib/validations/dashboard/storage/storageValidation";
import { ROUTES } from "@/routes/routes.constants";
import listingStyles from "@/styles/common/CommonListing.module.css";
import tableStyles from "@/styles/common/TableStyles.module.css";
import storageStyles from "@/styles/dashboard/StorageHub.module.css";

export default function StorageSecurityPage() {
    const showModal = useModal();
    const { showSnackbar } = useSnackbar();

    const {
        data: configRes,
        error: configError,
        isLoading: configLoading,
        refetch: refetchConfig,
    } = useGetGlobalStorageConfigQuery();
    const { data: providersRes } = useGetStorageProvidersQuery();
    const { data: modesRes, refetch: refetchModes } = useGetStorageModesQuery();

    const [backupPage, setBackupPage] = useState(1);
    const [backupPageSize, setBackupPageSize] = useState(10);
    const [backupTypeFilter, setBackupTypeFilter] = useState("");

    const {
        data: backupsRes,
        isFetching: backupsFetching,
        refetch: refetchBackups,
    } = useGetStorageBackupsQuery({
        page: backupPage,
        page_size: backupPageSize,
        backup_type: backupTypeFilter,
    });

    const [updateConfig, { isLoading: isSavingConfig }] = useUpdateGlobalStorageConfigMutation();
    const [createMode] = useCreateStorageModeMutation();

    const configData = configRes?.data;
    const providers = providersRes?.data || [];
    const modes = modesRes?.data || [];
    const backups = backupsRes?.data?.results || [];
    const totalBackups = backupsRes?.data?.count ?? 0;
    const totalBackupPages = Math.max(1, Math.ceil(totalBackups / backupPageSize));

    const methods = useForm({
        resolver: zodResolver(globalStorageConfigSchema),
        mode: "onChange",
        defaultValues: {
            allowed_extensions_text: "",
            blocked_extensions_text: "",
            allowed_mime_prefixes_text: "",
            enforce_magic_bytes: true,
            reject_double_extensions: true,
            max_global_file_size_mb: 100,
            backup_retention_days: 30,
        },
    });

    useEffect(() => {
        if (configData) {
            methods.reset({
                allowed_extensions_text: (configData.allowed_extensions || []).join(", "),
                blocked_extensions_text: (configData.blocked_extensions || []).join(", "),
                allowed_mime_prefixes_text: (configData.allowed_mime_prefixes || []).join(", "),
                enforce_magic_bytes: !!configData.enforce_magic_bytes,
                reject_double_extensions: !!configData.reject_double_extensions,
                max_global_file_size_mb: configData.max_global_file_size_mb ?? 100,
                backup_retention_days: configData.backup_retention_days ?? 30,
            });
        }
    }, [configData, methods]);

    const handleSaveConfig = async (formData) => {
        try {
            const payload = {
                allowed_extensions: parseCommaSeparatedList(formData.allowed_extensions_text, true),
                blocked_extensions: parseCommaSeparatedList(formData.blocked_extensions_text, true),
                allowed_mime_prefixes: parseCommaSeparatedList(formData.allowed_mime_prefixes_text, false),
                enforce_magic_bytes: !!formData.enforce_magic_bytes,
                reject_double_extensions: !!formData.reject_double_extensions,
                max_global_file_size_mb: Number(formData.max_global_file_size_mb),
                backup_retention_days: Number(formData.backup_retention_days),
            };
            const res = await updateConfig(payload).unwrap();
            showSnackbar(res.message || "Global security configuration updated", "success", 5000);
            refetchConfig();
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Failed to save security policy"), "error", 6000);
        }
    };

    const handleAddMode = () => {
        showModal({
            title: "Create Storage Mode",
            subtitle: "Add a custom operational mode without schema migrations",
            icon: <FiPlus />,
            submitText: "Create Mode",
            size: "md",
            defaultValues: {
                name: "",
                slug: "",
                allow_uploads: false,
                allow_reads: true,
                badge_variant: "warning",
                description: "",
            },
            fields: [
                {
                    name: "name",
                    label: "Mode Name",
                    placeholder: "e.g. Cold Archive",
                    required: true,
                },
                {
                    name: "slug",
                    label: "Slug",
                    placeholder: "e.g. cold_archive",
                    required: true,
                },
                {
                    name: "badge_variant",
                    label: "Badge Style",
                    type: "select",
                    options: BADGE_VARIANT_OPTIONS,
                    emptyOption: false,
                    required: true,
                },
                {
                    name: "allow_uploads",
                    label: "Allow New File Uploads",
                    type: "checkbox",
                },
                {
                    name: "allow_reads",
                    label: "Allow Reading / Serving Existing Files",
                    type: "checkbox",
                },
                {
                    name: "description",
                    label: "Description",
                    type: "textarea",
                    rows: 2,
                },
            ],
            schema: createStorageModeSchema,
            onSubmit: async (formData) => {
                try {
                    const res = await createMode(formData).unwrap();
                    showSnackbar(res.message || "Storage mode created", "success", 4000);
                    refetchModes();
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Failed to create storage mode"), "error", 5000);
                    throw err;
                }
            },
        });
    };

    const handleViewProviderGuide = (provider) => {
        showModal({
            title: `${provider.name} Setup Guide`,
            subtitle: `Adapter: ${provider.adapter_code} • Slug: ${provider.slug}`,
            icon: <FiBookOpen />,
            submitText: "Done",
            cancelText: "Close",
            size: "lg",
            children: () => <ProviderSetupGuidePanel provider={provider} />,
            onSubmit: async () => true,
        });
    };

    if (configLoading && !configData) {
        return <Loader text="Loading security policy & backup logs..." />;
    }

    if (configError && !configData) {
        return (
            <ErrorState
                message={extractErrorMessage(configError, "Unable to fetch storage configuration.")}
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
                    <FiShield className={listingStyles.pageIcon} />
                    <div>
                        <h1 className={listingStyles.pageTitle}>Storage Security & Backups</h1>
                        <p className={storageStyles.sectionHint}>
                            Manage global extension whitelists, anti-malware rules, dynamic providers/modes, and backup/migration audit logs.
                        </p>
                    </div>
                </div>
                <div className={storageStyles.headerActions}>
                    <Link href={ROUTES.DASHBOARD.STORAGE.INSTANCES}>
                        <Button variant="outline" icon={<FiHardDrive />}>
                            Instances
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.STORAGE.ASSETS}>
                        <Button variant="outline" icon={<FiFile />}>
                            Media Assets
                        </Button>
                    </Link>
                </div>
            </div>

            <div className={storageStyles.cardGrid}>
                {/* Global Security Rules Panel */}
                <div className={storageStyles.panelCard}>
                    <div className={storageStyles.panelHeader}>
                        <h2 className={storageStyles.panelTitle}>
                            <FiShield /> Global File Security Policy
                        </h2>
                    </div>

                    <FormProvider {...methods}>
                        <form
                            onSubmit={methods.handleSubmit(handleSaveConfig)}
                            style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-unit-4)" }}
                        >
                            <FormTextarea
                                name="allowed_extensions_text"
                                label="Global Allowed Extensions (Whitelist)"
                                rows={2}
                                required
                                description="Comma-separated extensions permitted anywhere in the platform."
                            />

                            <FormTextarea
                                name="blocked_extensions_text"
                                label="Explicitly Blocked Extensions (Blacklist)"
                                rows={2}
                                description="Dangerous executables & scripts permanently rejected (even inside double extensions)."
                            />

                            <FormInput
                                name="allowed_mime_prefixes_text"
                                label="Allowed MIME Type Prefixes"
                                description="e.g. image/, video/, application/pdf"
                            />

                            <div className={storageStyles.formGridTwo}>
                                <FormInput
                                    name="max_global_file_size_mb"
                                    label="Max Global File Size (MB)"
                                    type="number"
                                    required
                                />
                                <FormInput
                                    name="backup_retention_days"
                                    label="Backup Audit Retention (Days)"
                                    type="number"
                                    required
                                />
                            </div>

                            <FormCheckbox
                                name="enforce_magic_bytes"
                                label="Enforce Binary Magic-Byte Signature Verification (Blocks disguised executables)"
                            />
                            <FormCheckbox
                                name="reject_double_extensions"
                                label="Reject Suspicious Double Extensions (e.g. shell.php.jpg)"
                            />

                            <div className={storageStyles.actionRow}>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    icon={<FiSave />}
                                    isLoading={isSavingConfig}
                                    loadingText="Saving..."
                                >
                                    Save Security Policy
                                </Button>
                            </div>
                        </form>
                    </FormProvider>
                </div>

                {/* Dynamic Lookup Tables Panel */}
                <div className={storageStyles.panelCard}>
                    <div className={storageStyles.panelHeader}>
                        <h2 className={storageStyles.panelTitle}>
                            <FiLayers /> Dynamic Providers & Modes
                        </h2>
                        <Button variant="outline" size="sm" icon={<FiPlus />} onClick={handleAddMode}>
                            Add Mode
                        </Button>
                    </div>

                    <p className={storageStyles.sectionHint} style={{ marginBottom: "var(--spacing-unit-3)" }}>
                        Operational modes are stored in the database (`storage_mode`) to control read/write flags without migrations.
                    </p>

                    <div className={storageStyles.lookupList} style={{ marginBottom: "var(--spacing-unit-5)" }}>
                        {modes.map((m) => (
                            <div key={m.storagemode_id} className={storageStyles.lookupItem}>
                                <div>
                                    <div className={tableStyles.mainName}>{m.name}</div>
                                    <div className={tableStyles.slugText}>{m.slug}</div>
                                </div>
                                <div className={storageStyles.pillGroup}>
                                    <span className={storageStyles.pill}>
                                        Uploads: {m.allow_uploads ? "ON" : "OFF"}
                                    </span>
                                    <span className={storageStyles.pill}>
                                        Reads: {m.allow_reads ? "ON" : "OFF"}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <h4 className={storageStyles.sectionTitle} style={{ marginBottom: "var(--spacing-unit-2)" }}>
                        Registered Cloud Providers ({providers.length})
                    </h4>
                    <div className={storageStyles.lookupList}>
                        {providers.map((p) => (
                            <div key={p.storageprovider_id} className={storageStyles.lookupItem}>
                                <div>
                                    <div className={tableStyles.mainName}>{p.name}</div>
                                    <div className={tableStyles.slugText}>
                                        adapter: {p.adapter_code} • slug: {p.slug}
                                    </div>
                                </div>
                                <div className={storageStyles.actionRow}>
                                    <div className={storageStyles.pillGroup}>
                                        {(p.supported_file_types || []).map((t) => (
                                            <span key={t} className={`${storageStyles.pill} ${storageStyles.pillMuted}`}>
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        icon={<FiBookOpen />}
                                        onClick={() => handleViewProviderGuide(p)}
                                    >
                                        Setup Guide
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Backup & Migration Audit Log */}
            <div className={listingStyles.pageHeader} style={{ marginTop: "var(--spacing-unit-6)" }}>
                <div className={listingStyles.pageTitleWrapper}>
                    <FiArchive className={listingStyles.pageIcon} />
                    <h2 className={listingStyles.pageTitle}>Backup, Restore & Migration History</h2>
                </div>
                <Button variant="outline" size="sm" onClick={() => refetchBackups()}>
                    Refresh Logs
                </Button>
            </div>

            <TableLayout
                headerProps={{
                    showSearch: false,
                    filters: [
                        {
                            value: backupTypeFilter,
                            onChange: (v) => {
                                setBackupTypeFilter(v);
                                setBackupPage(1);
                            },
                            options: [
                                { value: "", label: "All Operations" },
                                { value: "EXPORT", label: "ZIP Exports" },
                                { value: "RESTORE", label: "ZIP Restores" },
                                { value: "MIGRATION", label: "Instance Migrations" },
                            ],
                        },
                    ],
                    activeFilterCount: backupTypeFilter ? 1 : 0,
                    onClearFilters: () => {
                        setBackupTypeFilter("");
                        setBackupPage(1);
                    },
                    showFilterButton: false,
                }}
                paginationProps={{
                    dataLength: backups.length,
                    totalCount: totalBackups,
                    currentPage: backupPage,
                    totalPages: totalBackupPages,
                    pageSize: backupPageSize,
                    onPageChange: (p) => p >= 1 && p <= totalBackupPages && setBackupPage(p),
                    onPageSizeChange: (s) => {
                        setBackupPageSize(s);
                        setBackupPage(1);
                    },
                    isFetching: backupsFetching,
                }}
            >
                <StorageBackupTable backups={backups} />
            </TableLayout>
        </div>
    );
}
