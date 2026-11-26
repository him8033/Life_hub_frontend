"use client";

/**
 * Main Dashboard Page
 * Route: /dashboard
 *
 * - Admin role: renders full platform-wide analytics (KPIs, growth/login trends,
 *   OTP/session/device/browser/OS donuts, cross-hub summaries, top users & recent logins).
 * - Standard user role: renders scoped personal workspace & security overview
 *   without calling admin-only analytics endpoints.
 */

import { useMemo, useCallback, useState } from "react";
import Link from "next/link";
import {
    FiUsers,
    FiLogIn,
    FiAlertTriangle,
    FiMonitor,
    FiKey,
    FiRefreshCw,
    FiTrendingUp,
    FiMap,
    FiBriefcase,
    FiShare2,
    FiArrowRight,
    FiUser,
    FiShield,
    FiCheckCircle,
} from "react-icons/fi";

import {
    useGetDashboardAnalyticsQuery,
    useGetMyDashboardAnalyticsQuery,
} from "@/services/api/dashboard/dashboardApi";
import { useUserRole } from "@/services/auth/role.service";
import { ROUTES } from "@/routes/routes.constants";
import { extractErrorMessage } from "@/utils/errorHandler";
import { formatDateTime } from "@/utils/date.utils";
import Button from "@/components/common/buttons/Button";
import Loader from "@/components/common/Loader";
import ErrorState from "@/components/common/ErrorState";
import {
    KpiCard,
    DonutCard,
    LoginActivityBarChart,
    UserGrowthAreaChart,
    HubSummaryCard,
    breakdownToChartData,
    formatMetricLabel,
    formatShortDate,
    formatCount,
} from "@/components/dashboard/DashboardAnalyticsWidgets";
import styles from "@/styles/dashboard/Dashboard.module.css";

const SESSION_COLOR_MAP = {
    active: "var(--success)",
    expired: "var(--warning)",
    revoked: "var(--destructive)",
};

const OTP_COLOR_MAP = {
    used: "var(--success)",
    failed: "var(--destructive)",
    expired: "var(--warning)",
    invalidated: "var(--gray-500)",
    pending: "var(--primary)",
};

const METHOD_COLOR_MAP = {
    email_password: "var(--primary)",
    google: "var(--info)",
    github: "var(--secondary-500)",
};

export default function DashboardPage() {
    const { isAdmin, user, mounted } = useUserRole();
    const [lastRefresh, setLastRefresh] = useState(() => Date.now());

    const adminQuery = useGetDashboardAnalyticsQuery(undefined, {
        skip: !mounted || !isAdmin,
        refetchOnMountOrArgChange: true,
    });

    const userQuery = useGetMyDashboardAnalyticsQuery(undefined, {
        skip: !mounted || isAdmin,
        refetchOnMountOrArgChange: true,
    });

    const activeQuery = isAdmin ? adminQuery : userQuery;
    const { data: response, isLoading, isFetching, isError, error, refetch } = activeQuery;

    const handleRefresh = useCallback(() => {
        setLastRefresh(Date.now());
        refetch();
    }, [refetch]);

    const payload = response?.data;

    if (!mounted || isLoading) {
        return (
            <div className={styles.center}>
                <Loader text="Loading dashboard analytics..." />
            </div>
        );
    }

    if (isError || !payload) {
        return (
            <div className={styles.center}>
                <ErrorState
                    message={extractErrorMessage(
                        error,
                        "Failed to load dashboard analytics. Please try again."
                    )}
                    onRetry={handleRefresh}
                    retryMsg="Refresh"
                />
            </div>
        );
    }

    return isAdmin ? (
        <AdminAnalyticsView
            data={payload}
            lastRefresh={lastRefresh}
            isFetching={isFetching}
            onRefresh={handleRefresh}
        />
    ) : (
        <UserOverviewView
            data={payload}
            user={user}
            lastRefresh={lastRefresh}
            isFetching={isFetching}
            onRefresh={handleRefresh}
        />
    );
}

// ── Admin Platform Analytics View ──────────────────────────────────────────
function AdminAnalyticsView({ data, lastRefresh, isFetching, onRefresh }) {
    const ov = data.overview || {};
    const travel = data.modules_summary?.travelhub || {};
    const portfolio = data.modules_summary?.portfoliohub || {};
    const otpCounts = data.otp_status_breakdown || {};

    const userGrowthData = useMemo(
        () =>
            (data.user_growth || []).map((d) => ({
                date: formatShortDate(d.date),
                "New Users": d.count,
            })),
        [data.user_growth]
    );

    const loginActivityData = useMemo(
        () =>
            (data.login_activity || []).map((d) => ({
                date: formatShortDate(d.date),
                Success: d.success,
                Failed: d.failed,
            })),
        [data.login_activity]
    );

    const loginMethodData = useMemo(
        () => breakdownToChartData(data.login_methods_breakdown, METHOD_COLOR_MAP),
        [data.login_methods_breakdown]
    );
    const sessionStatusData = useMemo(
        () => breakdownToChartData(data.session_status_breakdown, SESSION_COLOR_MAP),
        [data.session_status_breakdown]
    );
    const otpStatusData = useMemo(
        () => breakdownToChartData(data.otp_status_breakdown, OTP_COLOR_MAP),
        [data.otp_status_breakdown]
    );
    const deviceData = useMemo(
        () => breakdownToChartData(data.device_breakdown),
        [data.device_breakdown]
    );
    const browserData = useMemo(
        () => breakdownToChartData(data.browser_breakdown),
        [data.browser_breakdown]
    );
    const osData = useMemo(
        () => breakdownToChartData(data.os_breakdown),
        [data.os_breakdown]
    );

    const topUsers = data.top_users_by_logins || [];
    const recentLogins = data.recent_logins || [];

    return (
        <div className={styles.page}>
            {/* ── Header ─────────────────────────────────────── */}
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <div className={styles.headerTitleRow}>
                        <h1>Dashboard Overview</h1>
                        <span className={styles.roleBadge}>Admin Analytics</span>
                    </div>
                    <p>
                        Platform-wide identity, security &amp; module metrics · Updated{" "}
                        {new Date(lastRefresh).toLocaleTimeString("en-IN")}
                    </p>
                </div>
                <div className={styles.headerActions}>
                    <Button
                        variant="outline"
                        size="sm"
                        icon={<FiRefreshCw />}
                        isLoading={isFetching}
                        loadingText="Refreshing..."
                        onClick={onRefresh}
                    >
                        Refresh
                    </Button>
                </div>
            </div>

            {/* ── Primary KPI Cards ──────────────────────────── */}
            <div className={styles.kpiGrid}>
                <KpiCard
                    label="Total Users"
                    value={ov.total_users}
                    sub={`${formatCount(ov.active_users)} active · ${formatCount(ov.verified_users)} verified`}
                    icon={FiUsers}
                    accent="primary"
                />
                <KpiCard
                    label="New Last 30 Days"
                    value={ov.new_users_this_month}
                    sub={`${formatCount(ov.new_users_this_week)} this week · ${formatCount(ov.new_users_today)} today`}
                    icon={FiTrendingUp}
                    accent="success"
                />
                <KpiCard
                    label="Active Sessions"
                    value={ov.active_sessions}
                    sub={`${formatCount(ov.total_sessions)} total tracked`}
                    icon={FiMonitor}
                    accent="info"
                />
                <KpiCard
                    label="Logins Today"
                    value={ov.total_logins_today}
                    sub={`${formatCount(ov.success_logins_today)} success · ${ov.overall_success_rate ?? 0}% overall rate`}
                    icon={FiLogIn}
                    accent="success"
                />
                <KpiCard
                    label="Failed Logins Today"
                    value={ov.failed_logins_today}
                    sub={`${formatCount(ov.total_logins)} all-time attempts`}
                    icon={FiAlertTriangle}
                    accent="destructive"
                />
                <KpiCard
                    label="OTPs Verified"
                    value={otpCounts.used ?? 0}
                    sub={`${formatCount(otpCounts.pending ?? 0)} pending · ${formatCount(otpCounts.failed ?? 0)} failed`}
                    icon={FiKey}
                    accent="warning"
                />
            </div>

            {/* ── Growth & Login Trends ──────────────────────── */}
            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Growth &amp; Authentication Trends</h2>
                </div>
                <div className={styles.trendGrid}>
                    <UserGrowthAreaChart data={userGrowthData} />
                    <LoginActivityBarChart data={loginActivityData} />
                </div>
            </section>

            {/* ── Distribution Breakdowns ────────────────────── */}
            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Security &amp; Client Breakdowns</h2>
                </div>
                <div className={styles.chartGrid}>
                    <DonutCard
                        title="Login Methods"
                        data={loginMethodData}
                        manageHref={ROUTES.DASHBOARD.ACCOUNT.LOGINHISTORY}
                        manageLabel="History"
                    />
                    <DonutCard
                        title="Session Status"
                        data={sessionStatusData}
                        manageHref={ROUTES.DASHBOARD.ACCOUNT.USERSESSIONS}
                        manageLabel="Sessions"
                    />
                    <DonutCard
                        title="OTP Status"
                        data={otpStatusData}
                        manageHref={ROUTES.DASHBOARD.ACCOUNT.OTPS}
                        manageLabel="OTPs"
                    />
                    <DonutCard title="Device Breakdown" data={deviceData} />
                    <DonutCard title="Browser Breakdown" data={browserData} />
                    <DonutCard title="Operating Systems" data={osData} />
                </div>
            </section>

            {/* ── Life Hub Modules Summary ───────────────────── */}
            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Connected Hubs Summary</h2>
                </div>
                <div className={styles.hubGrid}>
                    <HubSummaryCard
                        title="Travel Hub"
                        icon={FiMap}
                        href={ROUTES.DASHBOARD.TRAVELSPOT.LIST}
                        linkLabel="Manage Spots"
                        stats={[
                            { label: "Total Spots", value: travel.total_spots ?? 0 },
                            { label: "Active", value: travel.active_spots ?? 0 },
                            { label: "Total Views", value: travel.total_views ?? 0 },
                        ]}
                    />
                    <HubSummaryCard
                        title="Portfolio Hub"
                        icon={FiBriefcase}
                        href={ROUTES.DASHBOARD.PORTFOLIO.PORTFOLIO.LIST}
                        linkLabel="Portfolios"
                        stats={[
                            { label: "Snapshots", value: portfolio.total_snapshots ?? 0 },
                            { label: "Resumes", value: portfolio.total_resumes ?? 0 },
                            { label: "Portfolios", value: portfolio.total_portfolios ?? 0 },
                            { label: "Views", value: portfolio.total_portfolio_views ?? 0 },
                        ]}
                    />
                    <HubSummaryCard
                        title="Identity Links"
                        icon={FiShare2}
                        href={ROUTES.DASHBOARD.ACCOUNT.SOCIALACCOUNTS}
                        linkLabel="Social Accounts"
                        stats={[
                            { label: "Linked Social", value: ov.social_accounts_count ?? 0 },
                            { label: "Public Sites", value: portfolio.public_portfolios ?? 0 },
                            { label: "Verified Users", value: ov.verified_users ?? 0 },
                        ]}
                    />
                </div>
            </section>

            {/* ── Top Users & Recent Logins ──────────────────── */}
            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>User Activity Insights</h2>
                </div>
                <div className={styles.twoColGrid}>
                    <div className={styles.chartCard}>
                        <div className={styles.chartCardHeader}>
                            <h3>Top 5 Most Active Users</h3>
                            <Link href={ROUTES.DASHBOARD.ACCOUNT.USERS} className={styles.sectionLink}>
                                All Users <FiArrowRight size={12} />
                            </Link>
                        </div>
                        <div className={styles.tableResponsive}>
                            <table className={styles.topUsersTable}>
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>User</th>
                                        <th>Logins</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {topUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan={3} className={styles.emptyTableCell}>
                                                No successful login data recorded
                                            </td>
                                        </tr>
                                    ) : (
                                        topUsers.map((u, idx) => (
                                            <tr key={u.email}>
                                                <td>
                                                    <span
                                                        className={`${styles.rank} ${
                                                            idx === 0 ? styles.rankTop : ""
                                                        }`}
                                                    >
                                                        {idx + 1}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className={styles.userCell}>
                                                        <span className={styles.userCellName}>
                                                            {u.name || "Unnamed User"}
                                                        </span>
                                                        <span className={styles.userCellEmail}>
                                                            {u.email}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={styles.loginCount}>
                                                        {formatCount(u.login_count)}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className={styles.chartCard}>
                        <div className={styles.chartCardHeader}>
                            <h3>Recent Login Attempts</h3>
                            <Link
                                href={ROUTES.DASHBOARD.ACCOUNT.LOGINHISTORY}
                                className={styles.sectionLink}
                            >
                                View All <FiArrowRight size={12} />
                            </Link>
                        </div>
                        {recentLogins.length === 0 ? (
                            <div className={styles.emptyChart}>No recent login attempts</div>
                        ) : (
                            <div className={styles.activityList}>
                                {recentLogins.map((item) => (
                                    <div key={item.loginhistory_id} className={styles.activityRow}>
                                        <div className={styles.activityLeft}>
                                            <span className={styles.activityEmail}>
                                                {item.user_email}
                                            </span>
                                            <span className={styles.activityMeta}>
                                                {formatMetricLabel(item.login_method)} ·{" "}
                                                {item.browser} / {item.operating_system} ·{" "}
                                                {item.ip_address}
                                            </span>
                                        </div>
                                        <div className={styles.activityRight}>
                                            <span
                                                className={`${styles.statusBadge} ${
                                                    item.success
                                                        ? styles.statusSuccess
                                                        : styles.statusFailed
                                                }`}
                                            >
                                                {item.success ? "Success" : "Failed"}
                                            </span>
                                            <span className={styles.activityTime}>
                                                {formatDateTime(item.created_at)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}

// ── Personal Workspace View (Non-Admin Users) ──────────────────────────────
function UserOverviewView({ data, user, lastRefresh, isFetching, onRefresh }) {
    const ov = data.overview || {};
    const travel = data.modules_summary?.travelhub || {};
    const portfolio = data.modules_summary?.portfoliohub || {};

    const loginActivityData = useMemo(
        () =>
            (data.login_activity || []).map((d) => ({
                date: formatShortDate(d.date),
                Success: d.success,
                Failed: d.failed,
            })),
        [data.login_activity]
    );

    const sessionStatusData = useMemo(
        () => breakdownToChartData(data.session_status_breakdown, SESSION_COLOR_MAP),
        [data.session_status_breakdown]
    );

    const recentLogins = data.recent_logins || [];

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <div className={styles.headerTitleRow}>
                        <h1>
                            Welcome back
                            {user?.first_name ? `, ${user.first_name}` : ""}
                        </h1>
                        {ov.email_verified && (
                            <span className={styles.roleBadge}>
                                <FiCheckCircle size={12} style={{ marginRight: 4 }} />
                                Verified
                            </span>
                        )}
                    </div>
                    <p>
                        Personal workspace &amp; security overview · Updated{" "}
                        {new Date(lastRefresh).toLocaleTimeString("en-IN")}
                    </p>
                </div>
                <div className={styles.headerActions}>
                    <Button
                        variant="outline"
                        size="sm"
                        icon={<FiRefreshCw />}
                        isLoading={isFetching}
                        loadingText="Refreshing..."
                        onClick={onRefresh}
                    >
                        Refresh
                    </Button>
                </div>
            </div>

            <div className={styles.kpiGrid}>
                <KpiCard
                    label="Active Sessions"
                    value={ov.active_sessions}
                    sub={`${formatCount(ov.total_sessions)} total sessions`}
                    icon={FiMonitor}
                    accent="info"
                />
                <KpiCard
                    label="My Logins"
                    value={ov.total_logins}
                    sub={`${ov.success_rate ?? 0}% success rate`}
                    icon={FiLogIn}
                    accent="success"
                />
                <KpiCard
                    label="Portfolios & Resumes"
                    value={(portfolio.total_portfolios ?? 0) + (portfolio.total_resumes ?? 0)}
                    sub={`${formatCount(portfolio.total_snapshots ?? 0)} snapshots`}
                    icon={FiBriefcase}
                    accent="primary"
                />
                <KpiCard
                    label="Travel Spots"
                    value={travel.total_spots ?? 0}
                    sub={`${formatCount(travel.total_views ?? 0)} views`}
                    icon={FiMap}
                    accent="warning"
                />
            </div>

            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Quick Navigation</h2>
                </div>
                <div className={styles.quickLinksGrid}>
                    <Link href={ROUTES.DASHBOARD.PROFILE} className={styles.quickLinkCard}>
                        <div className={styles.quickLinkLeft}>
                            <span className={styles.quickLinkIcon}>
                                <FiUser />
                            </span>
                            <div>
                                <div className={styles.quickLinkTitle}>My Profile</div>
                                <div className={styles.quickLinkSub}>Account &amp; security</div>
                            </div>
                        </div>
                        <FiArrowRight />
                    </Link>
                    <Link href={ROUTES.DASHBOARD.PORTFOLIO.SNAPSHOT.LIST} className={styles.quickLinkCard}>
                        <div className={styles.quickLinkLeft}>
                            <span className={styles.quickLinkIcon}>
                                <FiShield />
                            </span>
                            <div>
                                <div className={styles.quickLinkTitle}>Profile Snapshots</div>
                                <div className={styles.quickLinkSub}>
                                    {formatCount(portfolio.total_snapshots ?? 0)} saved
                                </div>
                            </div>
                        </div>
                        <FiArrowRight />
                    </Link>
                    <Link href={ROUTES.DASHBOARD.PORTFOLIO.RESUME.LIST} className={styles.quickLinkCard}>
                        <div className={styles.quickLinkLeft}>
                            <span className={styles.quickLinkIcon}>
                                <FiBriefcase />
                            </span>
                            <div>
                                <div className={styles.quickLinkTitle}>My Resumes</div>
                                <div className={styles.quickLinkSub}>
                                    {formatCount(portfolio.total_resumes ?? 0)} resumes
                                </div>
                            </div>
                        </div>
                        <FiArrowRight />
                    </Link>
                    <Link href={ROUTES.DASHBOARD.TRAVELSPOT.LIST} className={styles.quickLinkCard}>
                        <div className={styles.quickLinkLeft}>
                            <span className={styles.quickLinkIcon}>
                                <FiMap />
                            </span>
                            <div>
                                <div className={styles.quickLinkTitle}>Travel Spots</div>
                                <div className={styles.quickLinkSub}>
                                    {formatCount(travel.total_spots ?? 0)} spots
                                </div>
                            </div>
                        </div>
                        <FiArrowRight />
                    </Link>
                </div>
            </section>

            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>My Activity &amp; Sessions</h2>
                </div>
                <div className={styles.trendGrid}>
                    <LoginActivityBarChart
                        data={loginActivityData}
                        title="My Login Activity — Last 14 Days"
                    />
                    <DonutCard title="My Session Breakdown" data={sessionStatusData} />
                </div>
            </section>

            <section className={styles.section}>
                <div className={styles.chartCard}>
                    <div className={styles.chartCardHeader}>
                        <h3>Recent Sign-In Activity</h3>
                    </div>
                    {recentLogins.length === 0 ? (
                        <div className={styles.emptyChart}>No recent sign-in activity</div>
                    ) : (
                        <div className={styles.activityList}>
                            {recentLogins.map((item) => (
                                <div key={item.loginhistory_id} className={styles.activityRow}>
                                    <div className={styles.activityLeft}>
                                        <span className={styles.activityEmail}>
                                            {formatMetricLabel(item.login_method)}
                                        </span>
                                        <span className={styles.activityMeta}>
                                            {item.device} · {item.browser} · {item.ip_address}
                                        </span>
                                    </div>
                                    <div className={styles.activityRight}>
                                        <span
                                            className={`${styles.statusBadge} ${
                                                item.success
                                                    ? styles.statusSuccess
                                                    : styles.statusFailed
                                            }`}
                                        >
                                            {item.success ? "Success" : "Failed"}
                                        </span>
                                        <span className={styles.activityTime}>
                                            {formatDateTime(item.created_at)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
