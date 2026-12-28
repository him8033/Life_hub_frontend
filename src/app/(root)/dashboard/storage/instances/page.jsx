"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { z } from "zod";
import {
    FiArrowRightCircle,
    FiEdit,
    FiFile,
    FiFolderPlus,
    FiHardDrive,
    FiKey,
    FiPlus,
    FiRefreshCw,
    FiRepeat,
    FiShield,
    FiUploadCloud,
} from "react-icons/fi";
import TableLayout from "@/components/common/table/TableLayout";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import FormSelect from "@/components/common/forms/FormSelect";
import FormMultiSelect from "@/components/common/forms/FormMultiSelect";
import FormTextarea from "@/components/common/forms/FormTextarea";
import FormCheckbox from "@/components/common/forms/FormCheckbox";
import {
    StorageInstanceTable,
    ProviderSetupGuidePanel,
    ManualUploadModalFields,
    manualUploadSchema,
    buildManualUploadFormData,
} from "@/components/dashboard/storage";
import {
    downloadStorageInstanceBackup,
    useCreateStorageInstanceMutation,
    useDeleteStorageInstanceMutation,
    useEditStorageInstanceMutation,
    useGetStorageInstancesQuery,
    useGetStorageModesQuery,
    useGetStorageProvidersQuery,
    useLazyGetStorageInstanceImpactQuery,
    useMigrateStorageInstanceMutation,
    useReassignStorageInstanceAssetsMutation,
    useRestoreStorageInstanceMutation,
    useSyncStorageInstanceMutation,
    useTestStorageInstanceMutation,
    useUploadStorageAssetMutation,
} from "@/services/api/dashboard/storage/storageApi";
import { useModal } from "@/context/ModalContext";
import { useConfirm } from "@/context/ConfirmContext";
import { useSnackbar } from "@/context/SnackbarContext";
import { extractErrorMessage } from "@/utils/errorHandler";
import {
    CATEGORY_SCOPE_OPTIONS,
    formatBytes,
    parseCommaSeparatedList,
} from "@/utils/storage.utils";
import {
    createStorageInstanceSchema,
    editStorageInstanceSchema,
    migrateStorageInstanceSchema,
    reassignStorageInstanceSchema,
} from "@/lib/validations/dashboard/storage/storageValidation";
import { ROUTES } from "@/routes/routes.constants";
import styles from "@/styles/common/CommonListing.module.css";
import dashStyles from "@/styles/dashboard/Dashboard.module.css";
import storageStyles from "@/styles/dashboard/StorageHub.module.css";

function InstanceModalFields({ methods, providers, modes, isEdit }) {
    const selectedProviderId = methods.watch("provider_id");
    const activeProvider = providers.find(
        (p) => p.storageprovider_id === selectedProviderId || p.slug === selectedProviderId
    );
    const credFields = activeProvider?.credential_fields || [];

    const providerOptions = providers.map((p) => ({
        value: p.storageprovider_id,
        label: `${p.name} (${p.adapter_code})`,
    }));

    const modeOptions = modes.map((m) => ({
        value: m.storagemode_id,
        label: `${m.name} (${m.allow_uploads ? "Uploads ON" : "No Uploads"} / ${m.allow_reads ? "Reads ON" : "No Reads"})`,
    }));

    return (
        <>
            <div className={storageStyles.formGridTwo}>
                <FormInput
                    name="name"
                    label="Instance Name"
                    placeholder="e.g. Primary Cloudflare R2"
                    required
                />
                <FormInput
                    name="prefix"
                    label="Routing Prefix"
                    placeholder="e.g. r2-main, cld-1, vim-1"
                    required
                    description="Prepended to remote keys to track instance ownership"
                />
            </div>

            <div className={storageStyles.formGridTwo}>
                <FormSelect
                    name="provider_id"
                    label="Storage Provider"
                    options={providerOptions}
                    emptyOptionLabel="Select cloud platform..."
                    required
                />
                <FormSelect
                    name="mode_id"
                    label="Operational Mode"
                    options={modeOptions}
                    emptyOptionLabel="Select permission mode..."
                    required
                />
            </div>

            <div className={storageStyles.formGridTwo}>
                <FormInput
                    name="priority"
                    label="Priority Preference"
                    type="number"
                    placeholder="1"
                    required
                    description="1 = highest preference (checked first)"
                />
                <FormInput
                    name="max_file_size_mb"
                    label="Max Single File Size (MB)"
                    type="number"
                    placeholder="50"
                    required
                />
            </div>

            <div className={storageStyles.formGridTwo}>
                <FormInput
                    name="max_storage_gb"
                    label="Instance Quota Limit (GB)"
                    type="number"
                    placeholder="10"
                    required
                />
                <FormMultiSelect
                    name="category_scope"
                    label="Category Scope (Optional)"
                    options={CATEGORY_SCOPE_OPTIONS}
                    placeholder="All entity categories"
                    description="Leave empty to allow all modules"
                />
            </div>

            <div className={storageStyles.formGridTwo}>
                <FormInput
                    name="allowed_extensions_text"
                    label="Allowed Extensions (Optional)"
                    placeholder="e.g. jpg, png, webp, pdf"
                    description="Comma-separated. Empty inherits global whitelist."
                />
                <FormInput
                    name="allowed_mime_types_text"
                    label="Allowed MIME Patterns (Optional)"
                    placeholder="e.g. image/*, application/pdf"
                    description="Comma-separated MIME prefixes."
                />
            </div>

            <FormInput
                name="public_base_url"
                label="Runtime Public Base URL (Optional)"
                placeholder="Auto-derived (e.g. https://<project>.supabase.co/storage/v1/object/public/LifeHub)"
                description="Non-secret bucket/CDN URL prepended to relative folder paths at runtime for public reads. Leave blank to auto-derive from credentials."
            />

            {activeProvider && (
                <ProviderSetupGuidePanel
                    provider={activeProvider}
                    collapsible={true}
                    defaultOpen={!isEdit}
                />
            )}

            {activeProvider && (
                <div className={storageStyles.sectionBox}>
                    <h4 className={storageStyles.sectionTitle}>
                        <FiKey /> {activeProvider.name} Encrypted Credentials
                    </h4>
                    <p className={storageStyles.sectionHint}>
                        All secrets are encrypted with Fernet (AES-128-CBC + HMAC) before database storage.
                        {isEdit && " Leave secret fields unchanged/blank to retain existing encrypted values."}
                    </p>
                    {credFields.map((field) => {
                        const fieldName = `credentials.${field.name}`;
                        if (field.type === "textarea") {
                            return (
                                <FormTextarea
                                    key={field.name}
                                    name={fieldName}
                                    label={field.label}
                                    placeholder={field.placeholder || ""}
                                    required={!isEdit && field.required}
                                    rows={3}
                                />
                            );
                        }
                        return (
                            <FormInput
                                key={field.name}
                                name={fieldName}
                                label={field.label}
                                type={field.secret ? "password" : field.type || "text"}
                                placeholder={field.placeholder || ""}
                                required={!isEdit && field.required}
                            />
                        );
                    })}
                </div>
            )}

            <FormTextarea
                name="description"
                label="Notes / Description"
                rows={2}
                placeholder="Optional admin notes about this storage bucket or account"
            />

            <div className={storageStyles.formGridTwo}>
                <FormCheckbox name="is_active" label="Instance Enabled (Active)" />
                <FormCheckbox name="is_public" label="Public CDN Read Access" />
            </div>
        </>
    );
}

function RestoreZipModalFields({ methods }) {
    const selectedFile = methods.watch("zip_file");
    return (
        <>
            <label className={storageStyles.fileDropBox}>
                <FiUploadCloud size={28} style={{ color: "var(--primary)" }} />
                <span style={{ fontWeight: 600, color: "var(--foreground)" }}>
                    {selectedFile?.name ? selectedFile.name : "Click to choose a backup .zip archive"}
                </span>
                <span className={storageStyles.sectionHint}>
                    Supports exported instance ZIPs (with manifest.json) or manual file bundles
                </span>
                <input
                    type="file"
                    accept=".zip,application/zip"
                    className={storageStyles.fileInputHidden}
                    onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        methods.setValue("zip_file", file, { shouldValidate: true });
                    }}
                />
            </label>
            <div className={storageStyles.formGridTwo}>
                <FormInput
                    name="entity_type"
                    label="Default Entity Type"
                    placeholder="restored"
                    description="Used if files lack manifest.json metadata"
                />
                <FormInput
                    name="entity_id"
                    label="Default Entity ID"
                    placeholder="manual"
                />
            </div>
        </>
    );
}

export default function StorageInstancesPage() {
    const showModal = useModal();
    const confirm = useConfirm();
    const { showSnackbar } = useSnackbar();

    const [createInstance] = useCreateStorageInstanceMutation();
    const [editInstance] = useEditStorageInstanceMutation();
    const [deleteInstance] = useDeleteStorageInstanceMutation();
    const [testInstance] = useTestStorageInstanceMutation();
    const [restoreInstance] = useRestoreStorageInstanceMutation();
    const [migrateInstance] = useMigrateStorageInstanceMutation();
    const [reassignInstanceAssets] = useReassignStorageInstanceAssetsMutation();
    const [uploadAsset] = useUploadStorageAssetMutation();
    const [syncInstance] = useSyncStorageInstanceMutation();
    const [fetchImpact] = useLazyGetStorageInstanceImpactQuery();

    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [ordering, setOrdering] = useState("priority");
    const [filters, setFilters] = useState({
        provider: "",
        mode: "",
        is_active: "",
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isBusy, setIsBusy] = useState(false);

    const { data: providersRes } = useGetStorageProvidersQuery({ is_active: "true" });
    const { data: modesRes } = useGetStorageModesQuery({ is_active: "true" });
    const providers = providersRes?.data || [];
    const modes = modesRes?.data || [];

    const { data, error, isLoading, isFetching, refetch } = useGetStorageInstancesQuery({
        page: currentPage,
        page_size: pageSize,
        ordering,
        search: debouncedSearch,
        ...filters,
    });

    useEffect(() => {
        const t = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setCurrentPage(1);
        }, 400);
        return () => clearTimeout(t);
    }, [searchTerm]);

    const handleFilterChange = useCallback((key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
        setCurrentPage(1);
    }, []);

    const handleClearFilters = () => {
        setSearchTerm("");
        setDebouncedSearch("");
        setFilters({ provider: "", mode: "", is_active: "" });
        setOrdering("priority");
        setCurrentPage(1);
    };

    const activeFilterCount = Object.values(filters).filter(Boolean).length;

    const instances = data?.data?.results || data?.results || [];
    const summary = data?.data?.summary || {};
    const totalCount = data?.data?.count ?? data?.count ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    const buildInstancePayload = (formData) => ({
        name: formData.name,
        prefix: formData.prefix,
        provider_id: formData.provider_id,
        mode_id: formData.mode_id,
        priority: Number(formData.priority || 1),
        max_file_size_bytes: Math.round(Number(formData.max_file_size_mb || 50) * 1024 * 1024),
        max_storage_bytes: Math.round(Number(formData.max_storage_gb || 10) * 1024 * 1024 * 1024),
        allowed_extensions: parseCommaSeparatedList(formData.allowed_extensions_text, true),
        allowed_mime_types: parseCommaSeparatedList(formData.allowed_mime_types_text, false),
        category_scope: formData.category_scope || [],
        is_active: !!formData.is_active,
        is_public: !!formData.is_public,
        public_base_url: (formData.public_base_url || "").trim(),
        description: formData.description || "",
        credentials: formData.credentials || {},
    });

    const handleCreateInstance = () => {
        const defaultProvider = providers[0]?.storageprovider_id || "";
        const rwMode = modes.find((m) => m.slug === "read_write")?.storagemode_id || modes[0]?.storagemode_id || "";

        showModal({
            title: "Connect Storage Instance",
            subtitle: "Add a cloud storage bucket, media account, or video provider",
            icon: <FiPlus />,
            submitText: "Connect Instance",
            size: "lg",
            defaultValues: {
                name: "",
                prefix: "",
                provider_id: defaultProvider,
                mode_id: rwMode,
                priority: 1,
                max_file_size_mb: 50,
                max_storage_gb: 10,
                allowed_extensions_text: "",
                allowed_mime_types_text: "",
                category_scope: [],
                is_active: true,
                is_public: true,
                public_base_url: "",
                description: "",
                credentials: {},
            },
            schema: createStorageInstanceSchema,
            children: (methods) => (
                <InstanceModalFields
                    methods={methods}
                    providers={providers}
                    modes={modes}
                    isEdit={false}
                />
            ),
            onSubmit: async (formData) => {
                try {
                    const res = await createInstance(buildInstancePayload(formData)).unwrap();
                    showSnackbar(res.message || "Storage instance connected successfully", "success", 5000);
                    refetch();
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Failed to create storage instance"), "error", 5000);
                    throw err;
                }
            },
        });
    };

    const handleEditInstance = (inst) => {
        showModal({
            title: "Edit Storage Instance",
            subtitle: `${inst.name} (${inst.prefix})`,
            icon: <FiEdit />,
            submitText: "Save Changes",
            size: "lg",
            defaultValues: {
                name: inst.name || "",
                prefix: inst.prefix || "",
                provider_id: inst.provider?.storageprovider_id || "",
                mode_id: inst.mode?.storagemode_id || "",
                priority: inst.priority || 1,
                max_file_size_mb: Math.max(1, Math.round((inst.max_file_size_bytes || 52428800) / (1024 * 1024))),
                max_storage_gb: Math.max(1, Math.round((inst.max_storage_bytes || 10737418240) / (1024 * 1024 * 1024))),
                allowed_extensions_text: (inst.allowed_extensions || []).join(", "),
                allowed_mime_types_text: (inst.allowed_mime_types || []).join(", "),
                category_scope: inst.category_scope || [],
                is_active: !!inst.is_active,
                is_public: !!inst.is_public,
                public_base_url: inst.public_base_url || "",
                description: inst.description || "",
                credentials: inst.masked_credentials || {},
            },
            schema: editStorageInstanceSchema,
            children: (methods) => (
                <InstanceModalFields
                    methods={methods}
                    providers={providers}
                    modes={modes}
                    isEdit={true}
                />
            ),
            onSubmit: async (formData) => {
                try {
                    const res = await editInstance({
                        storageinstance_id: inst.storageinstance_id,
                        data: buildInstancePayload(formData),
                    }).unwrap();
                    showSnackbar(res.message || "Storage instance updated successfully", "success", 5000);
                    refetch();
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Failed to update storage instance"), "error", 5000);
                    throw err;
                }
            },
        });
    };

    const handleToggleActive = async (inst) => {
        const nextActive = !inst.is_active;
        const ok = await confirm({
            title: nextActive ? "Enable Storage Instance" : "Disable Storage Instance",
            message: nextActive
                ? `Enable "${inst.name}" (${inst.prefix})?`
                : `Warning: Disabling "${inst.name}" affects ${inst.files_count} stored file(s) and halts routing to this instance.`,
            confirmText: nextActive ? "Enable" : "Disable",
            cancelText: "Cancel",
            type: nextActive ? "info" : "warning",
        });
        if (!ok) return;

        try {
            setIsBusy(true);
            await editInstance({
                storageinstance_id: inst.storageinstance_id,
                data: { is_active: nextActive },
            }).unwrap();
            showSnackbar(
                `Instance "${inst.name}" ${nextActive ? "enabled" : "disabled"}`,
                "success",
                4000
            );
            refetch();
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Failed to update instance state"), "error", 5000);
        } finally {
            setIsBusy(false);
        }
    };

    const handleTestConnection = async (inst) => {
        try {
            setIsBusy(true);
            const res = await testInstance(inst.storageinstance_id).unwrap();
            showSnackbar(res.message || "Connection verified!", "success", 5000);
            refetch();
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Connection test failed"), "error", 6000);
            refetch();
        } finally {
            setIsBusy(false);
        }
    };

    const handleBackupDownload = async (inst) => {
        try {
            setIsBusy(true);
            showSnackbar(`Preparing ZIP backup for "${inst.name}"...`, "info", 3000);
            const filename = await downloadStorageInstanceBackup(inst.storageinstance_id, inst.prefix);
            showSnackbar(`Downloaded ${filename}`, "success", 5000);
        } catch (err) {
            showSnackbar(err?.message || "Failed to export backup ZIP", "error", 5000);
        } finally {
            setIsBusy(false);
        }
    };

    const handleRestoreZip = (inst) => {
        showModal({
            title: "Restore / Upload ZIP to Instance",
            subtitle: `Target: ${inst.name} (${inst.prefix})`,
            icon: <FiUploadCloud />,
            submitText: "Upload & Restore",
            size: "md",
            defaultValues: {
                zip_file: null,
                entity_type: "restored",
                entity_id: "manual",
            },
            schema: z.object({
                zip_file: z.any().refine((f) => f instanceof File, "Please select a .zip archive"),
                entity_type: z.string().optional(),
                entity_id: z.string().optional(),
            }),
            children: (methods) => <RestoreZipModalFields methods={methods} />,
            onSubmit: async (formData) => {
                try {
                    const fd = new FormData();
                    fd.append("file", formData.zip_file);
                    fd.append("entity_type", formData.entity_type || "restored");
                    fd.append("entity_id", formData.entity_id || "manual");
                    const res = await restoreInstance({
                        storageinstance_id: inst.storageinstance_id,
                        formData: fd,
                    }).unwrap();
                    showSnackbar(res.message || "Backup restored successfully", "success", 5000);
                    refetch();
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Restore failed"), "error", 6000);
                    throw err;
                }
            },
        });
    };

    const handleManualUploadForInstance = (inst) => {
        const writableList = instances.filter(
            (item) => item.is_active && item.mode?.allow_uploads
        );
        const writableOptions = writableList.map((item) => ({
            value: item.storageinstance_id,
            label: `${item.name} (${item.prefix}) — ${item.provider?.name}`,
        }));
        const defaultCategory =
            Array.isArray(inst.category_scope) && inst.category_scope.length > 0
                ? inst.category_scope[0]
                : "general";

        showModal({
            title: `Upload Files / Folder — ${inst.name}`,
            subtitle: `Upload individual files or an entire folder directly into ${inst.name} (${inst.prefix})`,
            icon: <FiFolderPlus />,
            submitText: "Upload Now",
            size: "md",
            defaultValues: {
                files: [],
                instance_id: inst.storageinstance_id,
                target_folder: "",
                preserve_folders: true,
                entity_type: defaultCategory,
                entity_id: "manual",
            },
            schema: manualUploadSchema,
            children: (methods) => (
                <ManualUploadModalFields
                    methods={methods}
                    instanceOptions={writableOptions}
                    instances={writableList}
                />
            ),
            onSubmit: async (formData) => {
                try {
                    const fd = buildManualUploadFormData(formData);
                    const res = await uploadAsset(fd).unwrap();
                    showSnackbar(res.message || "Files uploaded cleanly!", "success", 5000);
                    refetch();
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Upload rejected or failed"), "error", 6000);
                    throw err;
                }
            },
        });
    };

    const handleSyncBucket = (inst) => {
        const defaultCategory =
            Array.isArray(inst.category_scope) && inst.category_scope.length > 0
                ? inst.category_scope[0]
                : "general";

        showModal({
            title: `Sync Manual Cloud Files — ${inst.name}`,
            subtitle: `Scan files uploaded directly in ${inst.provider?.name} console and register them into Asset Registry.`,
            icon: <FiRefreshCw />,
            submitText: "Scan & Sync Bucket",
            size: "md",
            defaultValues: {
                prefix: "",
                entity_type: defaultCategory,
                entity_id: "manual",
                dry_run: false,
            },
            schema: z.object({
                prefix: z.string().optional().or(z.literal("")),
                entity_type: z.string().min(1, "Category is required"),
                entity_id: z.string().min(1, "Entity ID is required"),
                dry_run: z.boolean().default(false),
            }),
            fields: [
                {
                    name: "prefix",
                    label: "Folder Prefix / Subpath (Optional)",
                    type: "text",
                    placeholder: "Leave blank for entire bucket, or e.g. travelhub/travelspots",
                    description: "Restricts scan to objects inside a specific folder path.",
                },
                {
                    name: "entity_type",
                    label: "Owner Category",
                    type: "select",
                    options: CATEGORY_SCOPE_OPTIONS,
                    emptyOption: false,
                    required: true,
                },
                {
                    name: "entity_id",
                    label: "Owner Entity ID",
                    type: "text",
                    placeholder: "manual",
                    required: true,
                },
                {
                    name: "dry_run",
                    label: "Dry run (preview untracked files without modifying database)",
                    type: "checkbox",
                },
            ],
            onSubmit: async (formData) => {
                try {
                    const res = await syncInstance({
                        storageinstance_id: inst.storageinstance_id,
                        data: {
                            prefix: formData.prefix?.trim() || "",
                            entity_type: formData.entity_type || "general",
                            entity_id: formData.entity_id || "manual",
                            dry_run: Boolean(formData.dry_run),
                        },
                    }).unwrap();
                    showSnackbar(res.message || "Bucket scan completed", "success", 6000);
                    if (!formData.dry_run) {
                        refetch();
                    }
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Bucket scan failed"), "error", 6000);
                    throw err;
                }
            },
        });
    };

    const handleMigrateAssets = (inst) => {
        const targets = instances
            .filter(
                (item) =>
                    item.storageinstance_id !== inst.storageinstance_id &&
                    item.is_active &&
                    item.mode?.allow_uploads
            )
            .map((item) => ({
                value: item.storageinstance_id,
                label: `${item.name} (${item.prefix}) — ${formatBytes(item.remaining_storage_bytes)} free`,
            }));

        if (targets.length === 0) {
            showSnackbar(
                "No other active writable target instance available for migration.",
                "warning",
                5000
            );
            return;
        }

        showModal({
            title: "Migrate Instance Assets",
            subtitle: `Move ${inst.files_count} active file(s) out of "${inst.name}" (${inst.prefix})`,
            icon: <FiRepeat />,
            submitText: "Start Migration",
            size: "md",
            defaultValues: {
                target_instance_id: targets[0].value,
                delete_source: Boolean(inst.mode?.allow_uploads),
            },
            fields: [
                {
                    name: "target_instance_id",
                    label: "Target Storage Instance",
                    type: "select",
                    options: targets,
                    emptyOptionLabel: "Select destination instance...",
                    required: true,
                },
                {
                    name: "delete_source",
                    label: "Delete original files from source instance after verified transfer",
                    type: "checkbox",
                },
            ],
            schema: migrateStorageInstanceSchema,
            onSubmit: async (formData) => {
                try {
                    const res = await migrateInstance({
                        storageinstance_id: inst.storageinstance_id,
                        data: {
                            target_instance_id: formData.target_instance_id,
                            delete_source: !!formData.delete_source,
                        },
                    }).unwrap();
                    showSnackbar(res.message || "Migration completed", "success", 5000);
                    refetch();
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Migration failed"), "error", 6000);
                    throw err;
                }
            },
        });
    };

    const handleReassignAssets = (inst) => {
        const targets = instances
            .filter(
                (item) =>
                    item.storageinstance_id !== inst.storageinstance_id &&
                    item.is_active &&
                    item.mode?.allow_reads &&
                    item.provider?.adapter_code !== "gdrive" &&
                    item.provider?.adapter_code !== "vimeo"
            )
            .map((item) => ({
                value: item.storageinstance_id,
                label: `${item.name} (${item.prefix}) — ${item.public_base_url || item.provider?.name}`,
            }));

        if (targets.length === 0) {
            showSnackbar(
                "No other active readable folder-path target instance available.",
                "warning",
                5000
            );
            return;
        }

        showModal({
            title: "Switch Assets to Another Instance (Zero Re-Sync)",
            subtitle: `Re-point ${inst.files_count} active asset path(s) from "${inst.name}" without downloading files or re-syncing TravelSpots.`,
            icon: <FiArrowRightCircle />,
            submitText: "Switch Assets Now",
            size: "md",
            defaultValues: {
                target_instance_id: targets[0].value,
            },
            fields: [
                {
                    name: "target_instance_id",
                    label: "Destination Storage Instance (Same Folder Structure)",
                    type: "select",
                    options: targets,
                    emptyOptionLabel: "Select destination instance...",
                    required: true,
                    description: "Use when you have uploaded the same folder hierarchy directly to the new bucket/account.",
                },
            ],
            schema: reassignStorageInstanceSchema,
            onSubmit: async (formData) => {
                try {
                    const res = await reassignInstanceAssets({
                        storageinstance_id: inst.storageinstance_id,
                        data: { target_instance_id: formData.target_instance_id },
                    }).unwrap();
                    showSnackbar(res.message || "Assets reassigned successfully", "success", 5000);
                    refetch();
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Asset reassignment failed"), "error", 6000);
                    throw err;
                }
            },
        });
    };

    const handleDeleteInstance = async (inst) => {
        try {
            setIsBusy(true);
            const impactResp = await fetchImpact(inst.storageinstance_id).unwrap();
            const impact = impactResp?.data || {};
            const activeCount = impact.active_assets_count || 0;

            let confirmMsg = `Are you sure you want to remove "${inst.name}" (${inst.prefix})?`;
            let dialogType = "danger";

            if (activeCount > 0) {
                const breakdownText = (impact.affected_by_entity || [])
                    .map((b) => `${b.entity_type}: ${b.count}`)
                    .join(", ");
                confirmMsg =
                    `WARNING: "${inst.name}" (${inst.prefix}) currently hosts ${activeCount} active file(s) ` +
                    `(${breakdownText || "multiple modules"}). Deleting this instance will break access to those files! ` +
                    `Recommended: Use Migrate or switch Mode to "Read Only" instead. Force delete anyway?`;
                dialogType = "danger";
            }

            const ok = await confirm({
                title: activeCount > 0 ? "Warning: Files Will Be Affected" : "Delete Storage Instance",
                message: confirmMsg,
                confirmText: activeCount > 0 ? "Force Delete Instance" : "Delete",
                cancelText: "Cancel",
                type: dialogType,
            });
            if (!ok) return;

            const res = await deleteInstance({
                storageinstance_id: inst.storageinstance_id,
                force: activeCount > 0,
            }).unwrap();
            showSnackbar(res.message || "Storage instance deleted", "success", 5000);
            refetch();
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Failed to delete instance"), "error", 5000);
        } finally {
            setIsBusy(false);
        }
    };

    const headerFilters = [
        {
            value: filters.provider,
            onChange: (v) => handleFilterChange("provider", v),
            options: [
                { value: "", label: "All Providers" },
                ...providers.map((p) => ({ value: p.slug, label: p.name })),
            ],
        },
        {
            value: filters.mode,
            onChange: (v) => handleFilterChange("mode", v),
            options: [
                { value: "", label: "All Modes" },
                ...modes.map((m) => ({ value: m.slug, label: m.name })),
            ],
        },
        {
            value: filters.is_active,
            onChange: (v) => handleFilterChange("is_active", v),
            options: [
                { value: "", label: "All States" },
                { value: "true", label: "Enabled" },
                { value: "false", label: "Disabled" },
            ],
        },
        {
            value: ordering,
            onChange: (v) => setOrdering(v),
            options: [
                { value: "priority", label: "Priority (Highest First)" },
                { value: "-used_storage_bytes", label: "Usage (High-Low)" },
                { value: "-files_count", label: "Files Count" },
                { value: "name", label: "Name A-Z" },
            ],
        },
    ];

    if (isLoading && !data) {
        return <Loader text="Loading storage instances..." />;
    }

    if (error && !data) {
        return (
            <ErrorState
                message={extractErrorMessage(error, "Unable to fetch storage instances.")}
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
                    <FiHardDrive className={styles.pageIcon} />
                    <div>
                        <h1 className={styles.pageTitle}>Multi-Cloud Storage Instances</h1>
                        <p className={storageStyles.sectionHint}>
                            Connect Cloudflare R2, AWS S3, Supabase, Cloudinary, Vimeo & Google Drive with encrypted keys, mode permissions, and prefix routing.
                        </p>
                    </div>
                </div>
                <div className={storageStyles.headerActions}>
                    <Link href={ROUTES.DASHBOARD.STORAGE.ASSETS}>
                        <Button variant="outline" icon={<FiFile />}>
                            Media Assets
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.STORAGE.SECURITY}>
                        <Button variant="outline" icon={<FiShield />}>
                            Security & Backups
                        </Button>
                    </Link>
                    <Button variant="primary" icon={<FiPlus />} onClick={handleCreateInstance}>
                        Connect Instance
                    </Button>
                </div>
            </div>

            <div className={dashStyles.kpiGrid} style={{ marginBottom: "var(--spacing-unit-5)" }}>
                <div className={dashStyles.kpiCard}>
                    <span className={dashStyles.kpiLabel}>Total Instances</span>
                    <span className={dashStyles.kpiValue}>{summary.total_instances ?? totalCount}</span>
                </div>
                <div className={dashStyles.kpiCard}>
                    <span className={dashStyles.kpiLabel}>Active Writable</span>
                    <span className={dashStyles.kpiValue}>{summary.active_instances ?? 0}</span>
                </div>
                <div className={dashStyles.kpiCard}>
                    <span className={dashStyles.kpiLabel}>Read-Only / Draining</span>
                    <span className={dashStyles.kpiValue}>{summary.read_only_instances ?? 0}</span>
                </div>
                <div className={dashStyles.kpiCard}>
                    <span className={dashStyles.kpiLabel}>Tracked Files</span>
                    <span className={dashStyles.kpiValue}>{summary.total_files ?? 0}</span>
                </div>
                <div className={dashStyles.kpiCard}>
                    <span className={dashStyles.kpiLabel}>Pool Used / Capacity</span>
                    <span className={dashStyles.kpiValue} style={{ fontSize: "var(--text-lg)" }}>
                        {formatBytes(summary.total_used_bytes)} / {formatBytes(summary.total_capacity_bytes)}
                    </span>
                </div>
            </div>

            <TableLayout
                headerProps={{
                    searchTerm,
                    setSearchTerm,
                    filters: headerFilters,
                    activeFilterCount,
                    onClearFilters: handleClearFilters,
                    placeholder: "Search by instance name, prefix, or provider...",
                    size: "md",
                    showFilterButton: false,
                }}
                paginationProps={{
                    dataLength: instances.length,
                    totalCount,
                    currentPage,
                    totalPages,
                    pageSize,
                    onPageChange: (p) => p >= 1 && p <= totalPages && setCurrentPage(p),
                    onPageSizeChange: (s) => {
                        setPageSize(s);
                        setCurrentPage(1);
                    },
                    isFetching,
                }}
            >
                <StorageInstanceTable
                    instances={instances}
                    onEdit={handleEditInstance}
                    onDelete={handleDeleteInstance}
                    onTest={handleTestConnection}
                    onUpload={handleManualUploadForInstance}
                    onSyncBucket={handleSyncBucket}
                    onBackup={handleBackupDownload}
                    onRestore={handleRestoreZip}
                    onMigrate={handleMigrateAssets}
                    onReassignAssets={handleReassignAssets}
                    onToggleActive={handleToggleActive}
                    isLoading={isBusy || isFetching}
                />
            </TableLayout>

            {(isBusy || (isFetching && instances.length > 0)) && (
                <div className={styles.loadingOverlay}>
                    <Loader text="Processing..." />
                </div>
            )}
        </div>
    );
}
