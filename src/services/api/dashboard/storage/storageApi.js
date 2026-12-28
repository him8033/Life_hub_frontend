/**
 * Multi-Cloud Storage Hub API Service
 * Handles providers, modes, instances CRUD, test connectivity, ZIP backup/restore,
 * cross-instance migration, assets registry, and global security settings.
 */

import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/services/api/baseQueryWithReauth";
import { tokenService } from "@/services/auth/token.service";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export const storageApi = createApi({
    reducerPath: "storageApi",
    baseQuery: baseQueryWithReauth,

    tagTypes: [
        "StorageProviderList",
        "StorageModeList",
        "StorageInstanceList",
        "StorageInstance",
        "StorageAssetList",
        "StorageGlobalConfig",
        "StorageBackupList",
    ],

    endpoints: (builder) => ({
        // Providers & Modes (dynamic lookup tables)
        getStorageProviders: builder.query({
            query: (params = {}) => ({
                url: "storage/providers/",
                method: "GET",
                params,
            }),
            providesTags: ["StorageProviderList"],
        }),

        createStorageProvider: builder.mutation({
            query: (data) => ({
                url: "storage/providers/create/",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["StorageProviderList"],
        }),

        getStorageModes: builder.query({
            query: (params = {}) => ({
                url: "storage/modes/",
                method: "GET",
                params,
            }),
            providesTags: ["StorageModeList"],
        }),

        createStorageMode: builder.mutation({
            query: (data) => ({
                url: "storage/modes/create/",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["StorageModeList"],
        }),

        // Storage Instances CRUD & Operations
        getStorageInstances: builder.query({
            query: (params = {}) => ({
                url: "storage/instances/",
                method: "GET",
                params: {
                    search: params.search || undefined,
                    provider: params.provider || undefined,
                    mode: params.mode || undefined,
                    is_active: params.is_active !== "" ? params.is_active : undefined,
                    ordering: params.ordering || undefined,
                    page: params.page || 1,
                    page_size: params.page_size || 10,
                },
            }),
            providesTags: ["StorageInstanceList"],
        }),

        getStorageInstanceDetail: builder.query({
            query: (storageinstance_id) => ({
                url: `storage/instances/${storageinstance_id}/`,
                method: "GET",
            }),
            providesTags: (result, error, id) => [{ type: "StorageInstance", id }],
        }),

        getStorageInstanceImpact: builder.query({
            query: (storageinstance_id) => ({
                url: `storage/instances/${storageinstance_id}/impact/`,
                method: "GET",
            }),
        }),

        createStorageInstance: builder.mutation({
            query: (data) => ({
                url: "storage/instances/create/",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["StorageInstanceList"],
        }),

        editStorageInstance: builder.mutation({
            query: ({ storageinstance_id, data }) => ({
                url: `storage/instances/${storageinstance_id}/edit/`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: (result, error, { storageinstance_id }) => [
                "StorageInstanceList",
                { type: "StorageInstance", id: storageinstance_id },
            ],
        }),

        deleteStorageInstance: builder.mutation({
            query: ({ storageinstance_id, force = false }) => ({
                url: `storage/instances/${storageinstance_id}/delete/`,
                method: "DELETE",
                params: force ? { force: "true" } : undefined,
            }),
            invalidatesTags: ["StorageInstanceList", "StorageAssetList", "StorageBackupList"],
        }),

        testStorageInstance: builder.mutation({
            query: (storageinstance_id) => ({
                url: `storage/instances/${storageinstance_id}/test/`,
                method: "POST",
            }),
            invalidatesTags: (result, error, id) => [
                "StorageInstanceList",
                { type: "StorageInstance", id },
            ],
        }),

        restoreStorageInstance: builder.mutation({
            query: ({ storageinstance_id, formData }) => ({
                url: `storage/instances/${storageinstance_id}/restore/`,
                method: "POST",
                body: formData,
            }),
            invalidatesTags: ["StorageInstanceList", "StorageAssetList", "StorageBackupList"],
        }),

        migrateStorageInstance: builder.mutation({
            query: ({ storageinstance_id, data }) => ({
                url: `storage/instances/${storageinstance_id}/migrate/`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["StorageInstanceList", "StorageAssetList", "StorageBackupList"],
        }),

        reassignStorageInstanceAssets: builder.mutation({
            query: ({ storageinstance_id, data }) => ({
                url: `storage/instances/${storageinstance_id}/reassign-assets/`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["StorageInstanceList", "StorageInstance", "StorageAssetList", "StorageBackupList"],
        }),

        syncStorageInstance: builder.mutation({
            query: ({ storageinstance_id, data }) => ({
                url: `storage/instances/${storageinstance_id}/sync/`,
                method: "POST",
                body: data || {},
            }),
            invalidatesTags: (result, error, { storageinstance_id }) => [
                "StorageInstanceList",
                { type: "StorageInstance", id: storageinstance_id },
                "StorageAssetList",
            ],
        }),

        // Assets Registry
        getStorageAssets: builder.query({
            query: (params = {}) => ({
                url: "storage/assets/",
                method: "GET",
                params: {
                    search: params.search || undefined,
                    instance: params.instance || undefined,
                    entity_type: params.entity_type || undefined,
                    file_extension: params.file_extension || undefined,
                    status: params.status || undefined,
                    ordering: params.ordering || undefined,
                    page: params.page || 1,
                    page_size: params.page_size || 10,
                },
            }),
            providesTags: ["StorageAssetList"],
        }),

        uploadStorageAsset: builder.mutation({
            query: (formData) => ({
                url: "storage/assets/upload/",
                method: "POST",
                body: formData,
            }),
            invalidatesTags: ["StorageAssetList", "StorageInstanceList"],
        }),

        deleteStorageAsset: builder.mutation({
            query: ({ storageasset_id, soft = false }) => ({
                url: `storage/assets/${storageasset_id}/delete/`,
                method: "DELETE",
                params: soft ? { soft: "true" } : undefined,
            }),
            invalidatesTags: ["StorageAssetList", "StorageInstanceList"],
        }),

        // Global Security Config & Backup History
        getGlobalStorageConfig: builder.query({
            query: () => ({
                url: "storage/config/",
                method: "GET",
            }),
            providesTags: ["StorageGlobalConfig"],
        }),

        updateGlobalStorageConfig: builder.mutation({
            query: (data) => ({
                url: "storage/config/",
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["StorageGlobalConfig"],
        }),

        getStorageBackups: builder.query({
            query: (params = {}) => ({
                url: "storage/backups/",
                method: "GET",
                params: {
                    instance: params.instance || undefined,
                    backup_type: params.backup_type || undefined,
                    page: params.page || 1,
                    page_size: params.page_size || 10,
                },
            }),
            providesTags: ["StorageBackupList"],
        }),
    }),
});

/**
 * Authenticated binary download helper for instance ZIP backups and individual assets.
 */
async function downloadAuthenticatedFile(relativePath, fallbackFilename) {
    const { access, session_id } = tokenService.get();
    const headers = {};
    if (access) headers["authorization"] = `Bearer ${access}`;
    if (session_id && session_id !== "undefined" && session_id !== "null") {
        headers["x-session-id"] = session_id;
    }

    const response = await fetch(`${BASE_URL}/api/v1/${relativePath}`, {
        method: "GET",
        headers,
    });

    if (!response.ok) {
        let message = "Download failed";
        try {
            const errJson = await response.json();
            message =
                errJson?.errors?.non_field_errors?.[0] ||
                errJson?.message ||
                message;
        } catch {
            // ignore non-JSON body
        }
        throw new Error(message);
    }

    const disposition = response.headers.get("content-disposition") || "";
    const match = disposition.match(/filename="?([^";]+)"?/i);
    const filename = match?.[1] || response.headers.get("x-backup-filename") || fallbackFilename;

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(url);
    return filename;
}

export const downloadStorageInstanceBackup = (storageinstance_id, prefix = "instance") =>
    downloadAuthenticatedFile(
        `storage/instances/${storageinstance_id}/backup/`,
        `backup_${prefix}.zip`
    );

export const downloadStorageAssetFile = (storageasset_id, fileName = "asset") =>
    downloadAuthenticatedFile(
        `storage/assets/${storageasset_id}/download/`,
        fileName
    );

export const {
    useGetStorageProvidersQuery,
    useCreateStorageProviderMutation,
    useGetStorageModesQuery,
    useCreateStorageModeMutation,
    useGetStorageInstancesQuery,
    useGetStorageInstanceDetailQuery,
    useGetStorageInstanceImpactQuery,
    useLazyGetStorageInstanceImpactQuery,
    useCreateStorageInstanceMutation,
    useEditStorageInstanceMutation,
    useDeleteStorageInstanceMutation,
    useTestStorageInstanceMutation,
    useRestoreStorageInstanceMutation,
    useMigrateStorageInstanceMutation,
    useReassignStorageInstanceAssetsMutation,
    useSyncStorageInstanceMutation,
    useGetStorageAssetsQuery,
    useUploadStorageAssetMutation,
    useDeleteStorageAssetMutation,
    useGetGlobalStorageConfigQuery,
    useUpdateGlobalStorageConfigMutation,
    useGetStorageBackupsQuery,
} = storageApi;
