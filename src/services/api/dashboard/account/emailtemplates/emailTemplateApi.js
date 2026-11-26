/**
 * Email Template API Service
 * Handles all email template-related API calls for account management
 */

import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/services/api/baseQueryWithReauth";

export const emailTemplateApi = createApi({
    reducerPath: "emailTemplateApi",
    baseQuery: baseQueryWithReauth,

    tagTypes: ["EmailTemplateList", "EmailTemplate"],

    endpoints: (builder) => ({
        // Email Template List
        getEmailTemplateList: builder.query({
            query: (params = {}) => ({
                url: "accounts/emailtemplates/",
                method: "GET",
                params: {
                    search: params.search,
                    is_active: params.is_active,
                    ordering: params.ordering,
                    page: params.page,
                    page_size: params.page_size,
                },
            }),
            providesTags: ["EmailTemplateList"],
        }),

        // Email Template Detail
        getEmailTemplateDetail: builder.query({
            query: (emailtemplate_id) => ({
                url: `accounts/emailtemplates/${emailtemplate_id}/`,
                method: "GET",
            }),
            providesTags: (result, error, emailtemplate_id) => [
                { type: "EmailTemplate", id: emailtemplate_id },
            ],
        }),

        // Create Email Template
        createEmailTemplate: builder.mutation({
            query: (data) => ({
                url: "accounts/emailtemplates/create/",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["EmailTemplateList"],
        }),

        // Edit Email Template
        editEmailTemplate: builder.mutation({
            query: ({ emailtemplate_id, data }) => ({
                url: `accounts/emailtemplates/${emailtemplate_id}/edit/`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: (result, error, { emailtemplate_id }) => [
                "EmailTemplateList",
                { type: "EmailTemplate", id: emailtemplate_id },
            ],
        }),

        // Delete Email Template
        deleteEmailTemplate: builder.mutation({
            query: ({ emailtemplate_id }) => ({
                url: `accounts/emailtemplates/${emailtemplate_id}/delete/`,
                method: "DELETE",
            }),
            invalidatesTags: ["EmailTemplateList"],
        }),

        // Test Send Email Template
        testSendEmailTemplate: builder.mutation({
            query: ({ emailtemplate_id, data }) => ({
                url: `accounts/emailtemplates/${emailtemplate_id}/test/`,
                method: "POST",
                body: data,
            }),
        }),
    }),
});

export const {
    useGetEmailTemplateListQuery,
    useGetEmailTemplateDetailQuery,
    useCreateEmailTemplateMutation,
    useEditEmailTemplateMutation,
    useDeleteEmailTemplateMutation,
    useTestSendEmailTemplateMutation,
} = emailTemplateApi;
