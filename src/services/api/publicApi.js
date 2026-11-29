/**
 * Public Storefront API Service
 * Handles unauthenticated public endpoints outside account/auth.
 */

import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/services/api/baseQueryWithReauth";

export const publicApi = createApi({
    reducerPath: "publicApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["PublicHomeSummary"],
    endpoints: (builder) => ({
        getPublicHomeSummary: builder.query({
            query: () => ({
                url: "public/home-summary/",
                method: "GET",
            }),
            providesTags: ["PublicHomeSummary"],
        }),
    }),
});

export const { useGetPublicHomeSummaryQuery } = publicApi;
