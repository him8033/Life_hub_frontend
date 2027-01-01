/**
 * System Settings & Database Backup API Service
 * Handles global platform configuration, dynamic key-value settings,
 * live DB overview, full ZIP backup download, target DB testing,
 * backup ZIP restore, and 1-click DB clone.
 */

import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/services/api/baseQueryWithReauth";
import {
    downloadAuthenticatedFile,
    uploadAuthenticatedFormData,
} from "@/utils/download.utils";

export const settingsApi = createApi({
    reducerPath: "settingsApi",
    baseQuery: baseQueryWithReauth,

    tagTypes: [
        "GlobalSystemSetting",
        "ProjectVariables",
        "SystemSettingItemList",
        "DatabaseOverview",
        "DatabaseBackupLogList",
    ],

    endpoints: (builder) => ({
        // Global Platform Config
        getGlobalSystemSettings: builder.query({
            query: () => ({
                url: "settings/config/",
                method: "GET",
            }),
            providesTags: ["GlobalSystemSetting"],
        }),

        updateGlobalSystemSettings: builder.mutation({
            query: (data) => ({
                url: "settings/config/",
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["GlobalSystemSetting", "ProjectVariables", "DatabaseOverview"],
        }),

        // Project Variables (Branding, Theme, SEO/Meta/OG, Social & Contact)
        getProjectVariables: builder.query({
            query: () => ({
                url: "settings/project-variables/",
                method: "GET",
            }),
            providesTags: ["ProjectVariables"],
        }),

        updateProjectVariables: builder.mutation({
            query: (data) => ({
                url: "settings/project-variables/",
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["ProjectVariables", "GlobalSystemSetting", "SystemSettingItemList"],
        }),

        refreshPublicCache: builder.mutation({
            query: (body = { mode: "immediate" }) => ({
                url: "settings/public-cache/refresh/",
                method: "POST",
                body,
            }),
            invalidatesTags: ["GlobalSystemSetting", "ProjectVariables"],
        }),

        uploadSystemSettingAsset: builder.mutation({
            query: (formData) => ({
                url: "settings/assets/upload/",
                method: "POST",
                body: formData,
            }),
        }),

        // Dynamic Setting Items CRUD
        getSystemSettingItems: builder.query({
            query: (params = {}) => ({
                url: "settings/items/",
                method: "GET",
                params: {
                    search: params.search || undefined,
                    group: params.group || undefined,
                    value_type: params.value_type || undefined,
                    is_active: params.is_active !== "" ? params.is_active : undefined,
                    is_public:
                        params.is_public !== "" && params.is_public !== undefined
                            ? params.is_public
                            : undefined,
                    page: params.page || 1,
                    page_size: params.page_size || 10,
                },
            }),
            providesTags: ["SystemSettingItemList"],
        }),

        createSystemSettingItem: builder.mutation({
            query: (data) => ({
                url: "settings/items/create/",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["SystemSettingItemList", "ProjectVariables"],
        }),

        editSystemSettingItem: builder.mutation({
            query: ({ settingitem_id, data }) => ({
                url: `settings/items/${settingitem_id}/edit/`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["SystemSettingItemList", "ProjectVariables"],
        }),

        deleteSystemSettingItem: builder.mutation({
            query: (settingitem_id) => ({
                url: `settings/items/${settingitem_id}/delete/`,
                method: "DELETE",
            }),
            invalidatesTags: ["SystemSettingItemList", "ProjectVariables"],
        }),

        // Database Overview & Backup History
        getDatabaseOverview: builder.query({
            query: () => ({
                url: "settings/database/overview/",
                method: "GET",
            }),
            providesTags: ["DatabaseOverview"],
        }),

        getDatabaseBackupLogs: builder.query({
            query: (params = {}) => ({
                url: "settings/database/backups/",
                method: "GET",
                params: {
                    search: params.search || undefined,
                    operation_type: params.operation_type || undefined,
                    status: params.status || undefined,
                    page: params.page || 1,
                    page_size: params.page_size || 10,
                },
            }),
            providesTags: ["DatabaseBackupLogList"],
        }),

        getDatabaseBackupJobStatus: builder.query({
            query: (dbbackup_id) => ({
                url: `settings/database/backups/${dbbackup_id}/status/`,
                method: "GET",
            }),
        }),

        testTargetDatabase: builder.mutation({
            query: (data) => ({
                url: "settings/database/test-target/",
                method: "POST",
                body: data,
            }),
        }),

        restoreDatabaseToTarget: builder.mutation({
            query: (formData) => ({
                url: "settings/database/backup/restore-target/",
                method: "POST",
                body: formData,
            }),
            invalidatesTags: ["DatabaseBackupLogList", "DatabaseOverview"],
        }),

        cloneDatabaseToTarget: builder.mutation({
            query: (data) => ({
                url: "settings/database/clone-target/",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["DatabaseBackupLogList", "DatabaseOverview"],
        }),
    }),
});

export const downloadDatabaseBackupZip = (excludeSessions, format = "csv") => {
    const params = new URLSearchParams();
    if (typeof excludeSessions === "boolean") {
        params.set("exclude_sessions", excludeSessions ? "true" : "false");
    }
    const safeFormat = format === "sql" ? "sql" : "csv";
    params.set("file_format", safeFormat);
    const query = params.toString() ? `?${params.toString()}` : "";
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const ext = safeFormat === "sql" ? "sql" : "zip";
    return downloadAuthenticatedFile(
        `settings/database/backup/download/${query}`,
        `lifehub_db_backup_${stamp}.${ext}`
    );
};

export const downloadDatabaseBackup = downloadDatabaseBackupZip;

export const uploadDatabaseRestoreZipWithProgress = (formData, onUploadProgress) =>
    uploadAuthenticatedFormData(
        "settings/database/backup/restore-target/",
        formData,
        onUploadProgress
    );

export const {
    useGetGlobalSystemSettingsQuery,
    useUpdateGlobalSystemSettingsMutation,
    useGetProjectVariablesQuery,
    useUpdateProjectVariablesMutation,
    useRefreshPublicCacheMutation,
    useUploadSystemSettingAssetMutation,
    useGetSystemSettingItemsQuery,
    useCreateSystemSettingItemMutation,
    useEditSystemSettingItemMutation,
    useDeleteSystemSettingItemMutation,
    useGetDatabaseOverviewQuery,
    useGetDatabaseBackupLogsQuery,
    useGetDatabaseBackupJobStatusQuery,
    useTestTargetDatabaseMutation,
    useRestoreDatabaseToTargetMutation,
    useCloneDatabaseToTargetMutation,
} = settingsApi;
