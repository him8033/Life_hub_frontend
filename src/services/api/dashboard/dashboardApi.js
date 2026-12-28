/**
 * Dashboard Analytics API Service
 * - GET /api/v1/dashboard/analytics/ (Admin platform analytics)
 * - GET /api/v1/dashboard/my-analytics/ (Authenticated user personal analytics)
 */

import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/services/api/baseQueryWithReauth";

export const dashboardApi = createApi({
    reducerPath: "dashboardApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["DashboardAnalytics", "MyDashboardAnalytics"],
    endpoints: (builder) => ({
        getDashboardAnalytics: builder.query({
            query: () => ({
                url: "dashboard/analytics/",
                method: "GET",
            }),
            providesTags: ["DashboardAnalytics"],
        }),

        getMyDashboardAnalytics: builder.query({
            query: () => ({
                url: "dashboard/my-analytics/",
                method: "GET",
            }),
            providesTags: ["MyDashboardAnalytics"],
        }),
    }),
});

export const {
    useGetDashboardAnalyticsQuery,
    useGetMyDashboardAnalyticsQuery,
} = dashboardApi;
