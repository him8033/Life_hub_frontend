"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    FiArrowLeft,
    FiEdit,
    FiGlobe,
    FiImage,
    FiPhone,
    FiPlus,
    FiRefreshCw,
    FiSearch,
    FiShare2,
    FiSliders,
} from "react-icons/fi";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import Button from "@/components/common/buttons/Button";
import TableLayout from "@/components/common/table/TableLayout";
import { SystemSettingItemsTable } from "@/components/dashboard/settings";
import {
    useCreateSystemSettingItemMutation,
    useDeleteSystemSettingItemMutation,
    useEditSystemSettingItemMutation,
    useGetSystemSettingItemsQuery,
} from "@/services/api/dashboard/settings/settingsApi";
import { useProjectVariablesSection } from "@/components/dashboard/settings/useProjectVariablesSection";
import { useModal } from "@/context/ModalContext";
import { useConfirm } from "@/context/ConfirmContext";
import { useSnackbar } from "@/context/SnackbarContext";
import { extractErrorMessage } from "@/utils/errorHandler";
import { formatDateTime } from "@/utils/date.utils";
import { systemSettingItemSchema } from "@/lib/validations/dashboard/settings/settingsValidation";
import { ROUTES } from "@/routes/routes.constants";
import listingStyles from "@/styles/common/CommonListing.module.css";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

const GROUP_OPTIONS = [
    { value: "general", label: "General" },
    { value: "branding", label: "Branding & Theme" },
    { value: "seo", label: "SEO & Meta" },
    { value: "social", label: "Social & Footer" },
    { value: "contact", label: "Contact Details" },
    { value: "public", label: "Public Storefront" },
    { value: "database", label: "Database" },
    { value: "security", label: "Security" },
    { value: "notifications", label: "Notifications" },
    { value: "features", label: "Feature Flags" },
];

const VISIBILITY_OPTIONS = [
    { value: "", label: "All Variables" },
    { value: "true", label: "Public (SSR Bootstrap)" },
    { value: "false", label: "Internal / Secret" },
];

const VALUE_TYPE_OPTIONS = [
    { value: "string", label: "String" },
    { value: "integer", label: "Integer" },
    { value: "boolean", label: "Boolean" },
    { value: "json", label: "JSON" },
];

const SETTING_ITEM_FIELDS = [
    { name: "label", label: "Variable Label", placeholder: "e.g. Enable AI Travel Assistant", required: true },
    {
        name: "key",
        label: "Unique Key",
        placeholder: "e.g. promo_banner_text",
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
    { name: "value", label: "Value", placeholder: "Enter setting value (e.g. true, 25, JSON, or secret)" },
    { name: "description", label: "Description", type: "textarea", rows: 2, placeholder: "Optional note explaining how this setting is used" },
    { name: "is_public", label: "Expose in Public Site Bootstrap (SSR Cache)", type: "checkbox" },
    { name: "is_secret", label: "Encrypt & Mask Value (Secret)", type: "checkbox" },
    { name: "is_active", label: "Variable Active", type: "checkbox" },
];

export default function PublicVariablesCachePage() {
    const router = useRouter();
    const showModal = useModal();
    const confirm = useConfirm();
    const { showSnackbar } = useSnackbar();

    const [searchTerm, setSearchTerm] = useState("");
    const [groupFilter, setGroupFilter] = useState("");
    const [visibilityFilter, setVisibilityFilter] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const {
        configData,
        pvError,
        pvLoading,
        refetchPv,
        isRefreshingCache,
        lastWebhookStatus,
        handleRefreshPublicCache,
    } = useProjectVariablesSection();

    const {
        data: itemsRes,
        isFetching: itemsFetching,
        refetch: refetchItems,
    } = useGetSystemSettingItemsQuery({
        search: searchTerm,
        group: groupFilter,
        is_public: visibilityFilter,
        page,
        page_size: pageSize,
    });

    const [createItem] = useCreateSystemSettingItemMutation();
    const [editItem] = useEditSystemSettingItemMutation();
    const [deleteItem] = useDeleteSystemSettingItemMutation();

    const items = itemsRes?.data?.results || [];
    const totalItems = itemsRes?.data?.count ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const cachedStats = configData?.public_home_summary_stats || {};

    const handleCreateItem = () => {
        showModal({
            title: "Add System Variable / Custom Setting",
            subtitle: "Store public SSR variables, feature flags, or encrypted secrets without migrations",
            icon: <FiPlus />,
            submitText: "Create Variable",
            size: "md",
            defaultValues: {
                label: "",
                key: "",
                group: "public",
                value_type: "string",
                value: "",
                description: "",
                is_public: false,
                is_secret: false,
                is_active: true,
            },
            fields: SETTING_ITEM_FIELDS,
            schema: systemSettingItemSchema,
            onSubmit: async (formData) => {
                try {
                    const res = await createItem(formData).unwrap();
                    showSnackbar(res.message || "Variable created", "success", 4000);
                    refetchItems();
                    refetchPv();
                    router.refresh();
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Failed to create variable"), "error", 5000);
                    throw err;
                }
            },
        });
    };

    const handleEditItem = (item) => {
        showModal({
            title: `Edit Variable: ${item.label}`,
            subtitle: `Key: ${item.key} • Group: ${item.group}`,
            icon: <FiEdit />,
            submitText: "Save Changes",
            size: "md",
            defaultValues: {
                label: item.label || "",
                key: item.key || "",
                group: item.group || "public",
                value_type: item.value_type || "string",
                value: item.display_value || "",
                description: item.description || "",
                is_public: !!item.is_public,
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
                    showSnackbar(res.message || "Variable updated", "success", 4000);
                    refetchItems();
                    refetchPv();
                    router.refresh();
                } catch (err) {
                    showSnackbar(extractErrorMessage(err, "Failed to update variable"), "error", 5000);
                    throw err;
                }
            },
        });
    };

    const handleDeleteItem = async (item) => {
        const ok = await confirm({
            title: "Delete System Variable",
            message: `Delete '${item.key}' (${item.label}) permanently?`,
            confirmText: "Delete",
            type: "danger",
        });
        if (!ok) return;

        try {
            const res = await deleteItem(item.settingitem_id).unwrap();
            showSnackbar(res.message || "Variable deleted", "success", 4000);
            refetchItems();
            refetchPv();
            router.refresh();
        } catch (err) {
            showSnackbar(extractErrorMessage(err, "Failed to delete variable"), "error", 5000);
        }
    };

    if (pvLoading && !configData) {
        return <Loader text="Loading variables & SSR cache..." />;
    }

    if (pvError && !configData) {
        return (
            <ErrorState
                message={extractErrorMessage(pvError, "Unable to fetch variables.")}
                errorType="error"
                onRetry={() => refetchPv()}
                retryMsg="Refresh"
            />
        );
    }

    return (
        <div className={listingStyles.pageContainer}>
            <div className={listingStyles.pageHeader}>
                <div className={listingStyles.pageTitleWrapper}>
                    <FiGlobe className={listingStyles.pageIcon} />
                    <div>
                        <h1 className={listingStyles.pageTitle}>Variables &amp; SSR Cache</h1>
                        <p className={settingsStyles.sectionHint}>
                            Manage cached home-summary metrics, trigger Next.js SSR cache revalidation, and manage all public and internal/secret system variables in one place.
                        </p>
                    </div>
                </div>
                <div className={settingsStyles.headerActions}>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.HOME}>
                        <Button variant="outline" icon={<FiArrowLeft />}>
                            All Settings
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Snapshot Status & Quick Section Links */}
            <div className={settingsStyles.panelCard} style={{ marginBottom: "var(--spacing-6)" }}>
                <div className={settingsStyles.panelHeader}>
                    <div>
                        <h2 className={settingsStyles.panelTitle}>
                            <FiGlobe /> Public Data Snapshot &amp; Frontend SSR Cache
                        </h2>
                        <p className={settingsStyles.sectionHint}>
                            Public pages read these variables plus cached home-summary stats directly from Next.js server cache.
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        icon={<FiRefreshCw />}
                        onClick={handleRefreshPublicCache}
                        isLoading={isRefreshingCache}
                        loadingText="Syncing..."
                    >
                        Sync Public Data &amp; Revalidate
                    </Button>
                </div>

                <div className={settingsStyles.snapshotMetaRow}>
                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Last Snapshot Sync</div>
                        <div className={settingsStyles.telemetryValue}>
                            {configData?.public_snapshot_updated_at
                                ? formatDateTime(configData.public_snapshot_updated_at)
                                : "Not synced yet"}
                        </div>
                    </div>
                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Cached Spots</div>
                        <div className={settingsStyles.telemetryValue}>
                            {Number(cachedStats.total_spots ?? 0).toLocaleString("en-IN")}
                        </div>
                    </div>
                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Cached Pincodes</div>
                        <div className={settingsStyles.telemetryValue}>
                            {Number(cachedStats.total_pincodes ?? 0).toLocaleString("en-IN")}
                        </div>
                    </div>
                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Cached Categories</div>
                        <div className={settingsStyles.telemetryValue}>
                            {Number(cachedStats.total_categories ?? 0).toLocaleString("en-IN")}
                        </div>
                    </div>
                    <div className={settingsStyles.telemetryBox}>
                        <div className={settingsStyles.telemetryLabel}>Public Variables</div>
                        <div className={settingsStyles.telemetryValue}>
                            {configData?.public_variables_count ?? 0}
                        </div>
                    </div>
                </div>

                {lastWebhookStatus && (
                    <div
                        className={`${settingsStyles.statusCallout} ${
                            lastWebhookStatus.ok
                                ? settingsStyles.statusCalloutSuccess
                                : settingsStyles.statusCalloutWarning
                        }`}
                    >
                        <strong>Frontend Cache Revalidation:</strong>{" "}
                        <span>{lastWebhookStatus.message}</span>
                    </div>
                )}

                <div className={settingsStyles.actionRow}>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.BRANDING}>
                        <Button variant="outline" size="sm" icon={<FiImage />}>
                            Branding &amp; Theme
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.SEO}>
                        <Button variant="outline" size="sm" icon={<FiSearch />}>
                            SEO, Meta &amp; OG
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.SOCIAL}>
                        <Button variant="outline" size="sm" icon={<FiShare2 />}>
                            Footer &amp; Social
                        </Button>
                    </Link>
                    <Link href={ROUTES.DASHBOARD.SETTINGS.CONTACT}>
                        <Button variant="outline" size="sm" icon={<FiPhone />}>
                            Contact Us
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Unified System Variables & Custom Settings Table */}
            <div className={settingsStyles.panelCard}>
                <div className={settingsStyles.panelHeader}>
                    <div>
                        <h2 className={settingsStyles.panelTitle}>
                            <FiSliders /> All System Variables &amp; Custom Settings ({totalItems})
                        </h2>
                        <p className={settingsStyles.sectionHint}>
                            Single place to inspect and manage all public SSR bootstrap variables, feature flags, and encrypted internal secrets.
                        </p>
                    </div>
                    <Button variant="primary" icon={<FiPlus />} onClick={handleCreateItem}>
                        Add Variable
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
                                label: "Visibility",
                                value: visibilityFilter,
                                onChange: (val) => {
                                    setVisibilityFilter(val);
                                    setPage(1);
                                },
                                options: VISIBILITY_OPTIONS,
                            },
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
                        activeFilterCount: [searchTerm, groupFilter, visibilityFilter].filter(Boolean).length,
                        onClearFilters: () => {
                            setSearchTerm("");
                            setGroupFilter("");
                            setVisibilityFilter("");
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
