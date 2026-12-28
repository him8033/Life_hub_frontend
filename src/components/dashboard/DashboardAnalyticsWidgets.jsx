"use client";

/**
 * Reusable analytics chart & KPI widgets for the Main Dashboard.
 * All colors strictly reference CSS custom properties defined in globals.css.
 */

import Link from "next/link";
import {
    AreaChart,
    Area,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

import styles from "@/styles/dashboard/Dashboard.module.css";

export const CHART_PALETTE = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
    "var(--chart-6)",
];

const LABEL_MAP = {
    email_password: "Email / Password",
    google: "Google",
    github: "GitHub",
    active: "Active",
    expired: "Expired",
    revoked: "Revoked",
    used: "Used",
    failed: "Failed",
    invalidated: "Invalidated",
    pending: "Pending",
    desktop: "Desktop",
    mobile: "Mobile",
    tablet: "Tablet",
    unknown: "Unknown",
};

export function formatMetricLabel(key) {
    if (!key) return "Unknown";
    const lower = String(key).toLowerCase();
    if (LABEL_MAP[lower]) return LABEL_MAP[lower];
    return String(key)
        .replace(/_/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatCount(value) {
    return value == null ? "—" : Number(value).toLocaleString("en-IN");
}

export function formatShortDate(dateStr) {
    if (!dateStr) return "";
    const parts = String(dateStr).split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
    const [year, month, day] = parts;
    return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
    });
}

export function breakdownToChartData(obj, colorMap = null) {
    if (!obj) return [];
    return Object.entries(obj)
        .filter(([, value]) => Number(value) > 0)
        .map(([key, value], idx) => ({
            key,
            name: formatMetricLabel(key),
            value: Number(value),
            color: colorMap?.[key] || CHART_PALETTE[idx % CHART_PALETTE.length],
        }));
}

export function ChartTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div className={styles.tooltip}>
            {label && <div className={styles.tooltipTitle}>{label}</div>}
            {payload.map((entry, idx) => (
                <div key={idx} style={{ color: entry.color || "var(--foreground)" }}>
                    {entry.name}: <strong>{formatCount(entry.value)}</strong>
                </div>
            ))}
        </div>
    );
}

const ACCENT_MAP = {
    primary: "",
    success: styles.kpiCardAccentSuccess,
    warning: styles.kpiCardAccentWarning,
    destructive: styles.kpiCardAccentDestructive,
    info: styles.kpiCardAccentInfo,
    secondary: styles.kpiCardAccentSecondary,
};

const ICON_BG_MAP = {
    primary: "",
    success: styles.kpiIconSuccess,
    warning: styles.kpiIconWarning,
    destructive: styles.kpiIconDestructive,
    info: styles.kpiIconInfo,
    secondary: "",
};

export function KpiCard({ label, value, sub, icon: Icon, accent = "primary" }) {
    return (
        <div className={styles.kpiCard}>
            <div className={`${styles.kpiCardAccent} ${ACCENT_MAP[accent] || ""}`} />
            <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>{label}</span>
                {Icon && (
                    <span className={`${styles.kpiIconWrap} ${ICON_BG_MAP[accent] || ""}`}>
                        <Icon />
                    </span>
                )}
            </div>
            <div className={styles.kpiValue}>{formatCount(value)}</div>
            {sub && <div className={styles.kpiSub}>{sub}</div>}
        </div>
    );
}

export function UserGrowthAreaChart({ data, title = "User Growth — Last 30 Days" }) {
    const totalNew = data.reduce((sum, item) => sum + (item["New Users"] || 0), 0);

    return (
        <div className={styles.chartCard}>
            <div className={styles.chartCardHeader}>
                <h3>{title}</h3>
                <span className={styles.chartMeta}>{formatCount(totalNew)} signups</span>
            </div>
            <div className={styles.chartWrapper}>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="userGrowthFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                                <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                            tickLine={false}
                            minTickGap={20}
                        />
                        <YAxis
                            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <Area
                            type="monotone"
                            dataKey="New Users"
                            stroke="var(--chart-1)"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#userGrowthFill)"
                            activeDot={{ r: 5 }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export function LoginActivityBarChart({ data, title = "Login Activity — Last 14 Days" }) {
    const totalAttempts = data.reduce(
        (sum, item) => sum + (item.Success || 0) + (item.Failed || 0),
        0
    );

    return (
        <div className={styles.chartCard}>
            <div className={styles.chartCardHeader}>
                <h3>{title}</h3>
                <span className={styles.chartMeta}>{formatCount(totalAttempts)} attempts</span>
            </div>
            <div className={styles.chartWrapper}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                            tickLine={false}
                            minTickGap={12}
                        />
                        <YAxis
                            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar
                            dataKey="Success"
                            fill="var(--success)"
                            radius={[4, 4, 0, 0]}
                        />
                        <Bar
                            dataKey="Failed"
                            fill="var(--destructive)"
                            radius={[4, 4, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export function DonutCard({ title, data, manageHref, manageLabel = "View" }) {
    const total = data.reduce((sum, item) => sum + (item.value || 0), 0);

    return (
        <div className={styles.chartCard}>
            <div className={styles.chartCardHeader}>
                <h3>{title}</h3>
                <span className={styles.chartMeta}>
                    {formatCount(total)} total
                    {manageHref && (
                        <>
                            {" · "}
                            <Link href={manageHref} className={styles.sectionLink}>
                                {manageLabel}
                            </Link>
                        </>
                    )}
                </span>
            </div>
            {data.length === 0 || total === 0 ? (
                <div className={styles.emptyChart}>No data recorded yet</div>
            ) : (
                <div className={styles.chartWrapper}>
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="45%"
                                cy="50%"
                                innerRadius={52}
                                outerRadius={80}
                                paddingAngle={3}
                                dataKey="value"
                                stroke="var(--card)"
                                strokeWidth={2}
                            >
                                {data.map((entry, idx) => (
                                    <Cell
                                        key={entry.key || idx}
                                        fill={entry.color || CHART_PALETTE[idx % CHART_PALETTE.length]}
                                    />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value, name) => {
                                    const pct = total > 0 ? Math.round((value / total) * 100) : 0;
                                    return [`${formatCount(value)} (${pct}%)`, name];
                                }}
                                contentStyle={{
                                    background: "var(--card)",
                                    border: "1px solid var(--border)",
                                    borderRadius: "var(--radius-md)",
                                    fontSize: "var(--text-xs)",
                                    color: "var(--foreground)",
                                }}
                                itemStyle={{ color: "var(--foreground)" }}
                            />
                            <Legend
                                layout="vertical"
                                verticalAlign="middle"
                                align="right"
                                iconType="circle"
                                iconSize={8}
                                wrapperStyle={{ fontSize: 12, lineHeight: "1.7" }}
                                formatter={(value) => (
                                    <span style={{ color: "var(--foreground)" }}>{value}</span>
                                )}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}

export function HubSummaryCard({ title, icon: Icon, href, linkLabel = "Open", stats = [] }) {
    return (
        <div className={styles.hubCard}>
            <div className={styles.hubCardTop}>
                <div className={styles.hubTitleWrap}>
                    {Icon && <Icon />}
                    <span>{title}</span>
                </div>
                {href && (
                    <Link href={href} className={styles.sectionLink}>
                        {linkLabel}
                    </Link>
                )}
            </div>
            <div className={styles.hubStats}>
                {stats.map((stat) => (
                    <div key={stat.label} className={styles.hubStatItem}>
                        <span className={styles.hubStatValue}>{formatCount(stat.value)}</span>
                        <span className={styles.hubStatLabel}>{stat.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
