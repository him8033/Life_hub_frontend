"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { FiFile, FiHardDrive, FiShield, FiUploadCloud } from "react-icons/fi";
import TableLayout from "@/components/common/table/TableLayout";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import {
    StorageAssetTable,
    ManualUploadModalFields,
    manualUploadSchema,
    buildManualUploadFormData,
} from "@/components/dashboard/storage";
import {
    downloadStorageAssetFile,
    useDeleteStorageAssetMutation,
    useGetStorageAssetsQuery,
    useGetStorageInstancesQuery,
    useUploadStorageAssetMutation,
} from "@/services/api/dashboard/storage/storageApi";
import { useModal } from "@/context/ModalContext";
import { useConfirm } from "@/context/ConfirmContext";
import { useSnackbar } from "@/context/SnackbarContext";
import { extractErrorMessage } from "@/utils/errorHandler";
import { CATEGORY_SCOPE_OPTIONS } from "@/utils/storage.utils";
import { ROUTES } from "@/routes/routes.constants";
import styles from "@/styles/common/CommonListing.module.css";
import storageStyles from "@/styles/dashboard/StorageHub.module.css";

export default function StorageAssetsPage() {
    const showModal = useModal();
    const confirm = useConfirm();
    const { showSnackbar } = useSnackbar();

    const [uploadAsset] = useUploadStorageAssetMutation();
    const [deleteAsset] = useDeleteStorageAssetMutation();

    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [ordering, setOrdering] = useState("-created_at");
    const [filters, setFilters] = useState({
        instance: "",
        entity_type: "",
        status: "",
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isBusy, setIsBusy] = useState(false);

    const { data: instancesRes } = useGetStorageInstancesQuery({ page_size: 100 });
    const allInstances = instancesRes?.data?.results || [];

    const { data, error, isLoading, isFetching, refetch } = useGetStorageAssetsQuery({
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
        setFilters({ instance: "", entity_type: "", status: "" });
        setOrdering("-created_at");
        setCurrentPage(1);
    };

    const activeFilterCount = Object.values(filters).filter(Boolean).length;

    const assets = data?.data?.results || data?.results || [];
    const totalCount = data?.data?.count ?? data?.count ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    const handleManualUpload = () => {
        const writableList = allInstances.filter(
            (inst) => inst.is_active && inst.mode?.allow_uploads
        );
        const writableOptions = writableList.map((inst) => ({
            value: inst.storageinstance_id,
            label: `${inst.name} (${inst.prefix}) — ${inst.provider?.name}`,
        }));

        showModal({
            title: "Upload Files / Folder via Storage Hub",
            subtitle: "Validate file security and upload files or folders to Supabase / S3 / R2 / Local",
            icon: <FiUploadCloud />,
            submitText: "Upload Now",
            size: "md",
            defaultValues: {
                files: [],
                instance_id: "",
                target_folder: "",
                preserve_folders: true,
                entity_type: "general",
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

    const handleCopyUrl = async (asset) => {
        try {
            await navigator.clipboard.writeText(asset.public_url);
            showSnackbar("Asset URL copied to clipboard", "success", 3000);
        } catch {
            showSnackbar("Failed to copy URL", "error", 3000);
        }
    };

    const handleDownload = async (asset) => {
        try {
            setIsBusy(true);
            await downloadStorageAssetFile(asset.storageasset_id, asset.file_name);
            showSnackbar(`Downloaded ${asset.file_name}`, "success", 3000);
        } catch (err) {
            showSnackbar(err?.message || "Failed to download file", "error", 5000);
        } finally {
            setIsBusy(false);
        }
    };

    const handleDelete = async (asset) => {
        const ok = await confirm({
            title: "Delete Stored Asset",
            message: `Remove "${asset.file_name}" from "${asset.instance_name}" (${asset.instance_prefix})? This also deletes the remote cloud file.`,
            confirmText: "Delete",
            cancelText: "Cancel",
            type: "danger",
        });
        if (!ok) return;

        try {
            setIsBusy(true);
            const res = await deleteAsset({ storageasset_id: asset.storageasset_id }).unwrap();
            showSnackbar(res.message || "Asset deleted", "success", 4000);
            refetch();
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Failed to delete asset"), "error", 5000);
        } finally {
            setIsBusy(false);
        }
    };

    const headerFilters = [
        {
            value: filters.instance,
            onChange: (v) => handleFilterChange("instance", v),
            options: [
                { value: "", label: "All Instances" },
                ...allInstances.map((i) => ({
                    value: i.storageinstance_id,
                    label: `${i.name} (${i.prefix})`,
                })),
            ],
        },
        {
            value: filters.entity_type,
            onChange: (v) => handleFilterChange("entity_type", v),
            options: [{ value: "", label: "All Categories" }, ...CATEGORY_SCOPE_OPTIONS],
        },
        {
            value: filters.status,
            onChange: (v) => handleFilterChange("status", v),
            options: [
                { value: "", label: "All Status" },
                { value: "ACTIVE", label: "Active" },
                { value: "MIGRATING", label: "Migrating" },
                { value: "ORPHANED", label: "Orphaned" },
            ],
        },
        {
            value: ordering,
            onChange: (v) => setOrdering(v),
            options: [
                { value: "-created_at", label: "Newest First" },
                { value: "created_at", label: "Oldest First" },
                { value: "-file_size_bytes", label: "Largest First" },
                { value: "file_name", label: "Filename A-Z" },
            ],
        },
    ];

    if (isLoading && !data) {
        return <Loader text="Loading asset registry..." />;
    }

    if (error && !data) {
        return (
            <ErrorState
                message={extractErrorMessage(error, "Unable to fetch stored assets.")}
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
                    <FiFile className={styles.pageIcon} />
                    <div>
                        <h1 className={styles.pageTitle}>Media & Asset Registry</h1>
                        <p className={storageStyles.sectionHint}>
                            Track every file uploaded across all storage instances, inspect SHA-256 hashes, download, or upload manually.
                        </p>
                    </div>
                </div>
                <div className={storageStyles.headerActions}>
                    <Link href={ROUTES.DASHBOARD.STORAGE.INSTANCES}>
                        <Button variant="outline" icon={<FiHardDrive />}>
                            Instances
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.STORAGE.SECURITY}>
                        <Button variant="outline" icon={<FiShield />}>
                            Security & Backups
                        </Button>
                    </Link>
                    <Button variant="primary" icon={<FiUploadCloud />} onClick={handleManualUpload}>
                        Upload Files / Folder
                    </Button>
                </div>
            </div>

            <TableLayout
                headerProps={{
                    searchTerm,
                    setSearchTerm,
                    filters: headerFilters,
                    activeFilterCount,
                    onClearFilters: handleClearFilters,
                    placeholder: "Search by filename, asset ID, prefix, or entity ID...",
                    size: "md",
                    showFilterButton: false,
                }}
                paginationProps={{
                    dataLength: assets.length,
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
                <StorageAssetTable
                    assets={assets}
                    onCopyUrl={handleCopyUrl}
                    onDownload={handleDownload}
                    onDelete={handleDelete}
                    isLoading={isBusy || isFetching}
                />
            </TableLayout>

            {(isBusy || (isFetching && assets.length > 0)) && (
                <div className={styles.loadingOverlay}>
                    <Loader text="Processing..." />
                </div>
            )}
        </div>
    );
}
