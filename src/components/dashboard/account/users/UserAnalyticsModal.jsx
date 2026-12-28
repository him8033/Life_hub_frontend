'use client';

import React, { useState, useEffect } from 'react';
import {
    FiX,
    FiRefreshCw,
    FiMonitor,
    FiLogIn,
    FiShield,
    FiUser,
    FiCheckCircle,
    FiAlertCircle,
    FiClock,
    FiGlobe,
    FiSmartphone,
    FiKey,
    FiLock,
} from 'react-icons/fi';
import { FaGoogle, FaGithub, FaDesktop, FaMobileAlt, FaTabletAlt } from 'react-icons/fa';

import { useGetUserAnalyticsQuery } from '@/services/api/dashboard/account/users/userApi';
import { formatDateTime } from '@/utils/date.utils';
import { getSessionStatus, SESSION_STATUS_LABELS } from '@/utils/sessionHandler';
import Button from '@/components/common/buttons/Button';
import Loader from '@/components/common/Loader';
import ErrorState from '@/components/common/ErrorState';

import styles from '@/styles/dashboard/account/users/UserAnalyticsModal.module.css';

const SESSION_BADGE_CLASS = {
    active: styles.badgeSuccess,
    revoked: styles.badgeDanger,
    expired: styles.badgeWarning,
};

export default function UserAnalyticsModal({ isOpen, user, onClose }) {
    const [activeTab, setActiveTab] = useState('sessions'); // 'sessions' | 'logins' | 'security'
    const [sessionFilter, setSessionFilter] = useState('active'); // 'active' | 'all'

    const userId = user?.user_id;

    const {
        data: response,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetUserAnalyticsQuery(userId, {
        skip: !isOpen || !userId,
    });

    const analytics = response?.data;

    // Close on Escape key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    // Helper for device icon
    const getDeviceIcon = (deviceStr) => {
        const d = (deviceStr || '').toLowerCase();
        if (d.includes('mobile') || d.includes('phone') || d.includes('android') || d.includes('iphone')) {
            return <FaMobileAlt />;
        }
        if (d.includes('tablet') || d.includes('ipad')) {
            return <FaTabletAlt />;
        }
        return <FaDesktop />;
    };

    // Helper for social provider icon
    const getProviderIcon = (slug) => {
        const s = (slug || '').toLowerCase();
        if (s.includes('google')) return <FaGoogle style={{ color: 'var(--primary)' }} />;
        if (s.includes('github')) return <FaGithub />;
        return <FiGlobe />;
    };

    const userData = analytics?.user || user;
    const loginSummary = analytics?.login_summary;
    const sessionSummary = analytics?.session_summary;
    const securitySummary = analytics?.security_summary;

    const allSessions = sessionSummary?.all_sessions || sessionSummary?.recent_sessions || [];
    const displayedSessions =
        sessionFilter === 'active'
            ? sessionSummary?.active_sessions || []
            : allSessions;

    const userInitials =
        `${userData?.first_name?.[0] || ''}${userData?.last_name?.[0] || ''}`.toUpperCase() ||
        userData?.email?.[0]?.toUpperCase() ||
        'U';

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContainer} onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className={styles.modalHeader}>
                    <div className={styles.headerLeft}>
                        {userData?.profile?.profile_image ? (
                            <img
                                src={userData.profile.profile_image}
                                alt={userData.full_name || 'User'}
                                className={styles.avatar}
                            />
                        ) : (
                            <div className={styles.avatar}>{userInitials}</div>
                        )}
                        <div className={styles.headerInfo}>
                            <div className={styles.userNameRow}>
                                <span className={styles.userName}>
                                    {userData?.full_name || `${userData?.first_name || ''} ${userData?.last_name || ''}`.trim() || 'User'}
                                </span>
                                <span className={styles.codeBadge}>{userData?.user_id}</span>
                                <span
                                    className={`${styles.badge} ${
                                        userData?.status === 'active' ? styles.badgeSuccess : styles.badgeDanger
                                    }`}
                                >
                                    {userData?.status_name || userData?.status || 'Unknown'}
                                </span>
                            </div>
                            <div className={styles.userEmail}>
                                <span>{userData?.email}</span>
                                {userData?.phone_number && (
                                    <>
                                        <span>•</span>
                                        <span>{userData.phone_number}</span>
                                    </>
                                )}
                                {(userData?.roles || []).map((r) => (
                                    <span key={typeof r === 'string' ? r : r.slug} className={styles.codeBadge}>
                                        {typeof r === 'string' ? r : r.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className={styles.headerActions}>
                        <Button
                            variant="ghost"
                            size="sm"
                            icon={<FiRefreshCw className={isFetching ? 'spin' : ''} />}
                            onClick={() => refetch()}
                            disabled={isFetching}
                            title="Refresh Analytics"
                        />
                        <button className={styles.closeButton} onClick={onClose} aria-label="Close modal">
                            <FiX />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className={styles.modalBody}>
                    {isLoading ? (
                        <div style={{ padding: 'var(--spacing-12) 0' }}>
                            <Loader size="medium" text="Loading user analytics..." fullPage={false} />
                        </div>
                    ) : isError ? (
                        <ErrorState
                            title="Failed to load user analytics"
                            message={error?.data?.message || error?.message || 'Could not fetch analytics data'}
                            onRetry={refetch}
                        />
                    ) : (
                        <>
                            {/* KPI Metrics Grid */}
                            <div className={styles.kpiGrid}>
                                <div className={styles.kpiCard}>
                                    <div className={styles.kpiHeader}>
                                        <span>Active Sessions</span>
                                        <FiMonitor className={styles.kpiIcon} />
                                    </div>
                                    <div className={styles.kpiValue}>
                                        {sessionSummary?.active_sessions_count ?? 0}
                                    </div>
                                    <div className={styles.kpiSubtext}>
                                        {sessionSummary?.total_sessions ?? 0} total sessions tracked
                                    </div>
                                </div>

                                <div className={styles.kpiCard}>
                                    <div className={styles.kpiHeader}>
                                        <span>Total Logins</span>
                                        <FiLogIn className={styles.kpiIcon} />
                                    </div>
                                    <div className={styles.kpiValue}>
                                        {loginSummary?.total_logins ?? 0}
                                    </div>
                                    <div className={styles.kpiSubtext}>
                                        {loginSummary?.success_rate ?? 0}% success rate
                                    </div>
                                </div>

                                <div className={styles.kpiCard}>
                                    <div className={styles.kpiHeader}>
                                        <span>Security Health</span>
                                        <FiShield className={styles.kpiIcon} />
                                    </div>
                                    <div className={styles.kpiValue}>
                                        {securitySummary?.has_usable_password ? 'Protected' : 'OAuth Only'}
                                    </div>
                                    <div className={styles.kpiSubtext}>
                                        {securitySummary?.social_accounts?.length ?? 0} linked social accounts
                                    </div>
                                </div>

                                <div className={styles.kpiCard}>
                                    <div className={styles.kpiHeader}>
                                        <span>Last Activity</span>
                                        <FiClock className={styles.kpiIcon} />
                                    </div>
                                    <div className={styles.kpiValue} style={{ fontSize: 'var(--text-base)', lineHeight: 1.3 }}>
                                        {userData?.last_login ? formatDateTime(userData.last_login) : 'Never'}
                                    </div>
                                    <div className={styles.kpiSubtext}>
                                        IP: {userData?.last_login_ip || 'N/A'}
                                    </div>
                                </div>
                            </div>

                            {/* Tabs Header */}
                            <div className={styles.tabsContainer}>
                                <button
                                    className={`${styles.tabButton} ${
                                        activeTab === 'sessions' ? styles.tabButtonActive : ''
                                    }`}
                                    onClick={() => setActiveTab('sessions')}
                                >
                                    <FiMonitor />
                                    <span>Sessions</span>
                                    <span
                                        className={`${styles.tabBadge} ${
                                            activeTab === 'sessions' ? styles.tabBadgeActive : ''
                                        }`}
                                    >
                                        {sessionSummary?.total_sessions ?? sessionSummary?.active_sessions_count ?? 0}
                                    </span>
                                </button>

                                <button
                                    className={`${styles.tabButton} ${
                                        activeTab === 'logins' ? styles.tabButtonActive : ''
                                    }`}
                                    onClick={() => setActiveTab('logins')}
                                >
                                    <FiLogIn />
                                    <span>Login History</span>
                                    <span
                                        className={`${styles.tabBadge} ${
                                            activeTab === 'logins' ? styles.tabBadgeActive : ''
                                        }`}
                                    >
                                        {loginSummary?.total_logins ?? 0}
                                    </span>
                                </button>

                                <button
                                    className={`${styles.tabButton} ${
                                        activeTab === 'security' ? styles.tabButtonActive : ''
                                    }`}
                                    onClick={() => setActiveTab('security')}
                                >
                                    <FiShield />
                                    <span>Security & Profile</span>
                                </button>
                            </div>

                            {/* Tab 1: Sessions */}
                            {activeTab === 'sessions' && (
                                <div className={styles.tabContent}>
                                    <div className={styles.subFilterBar}>
                                        <div className={styles.segmentedControl}>
                                            <button
                                                className={`${styles.segmentButton} ${
                                                    sessionFilter === 'active' ? styles.segmentButtonActive : ''
                                                }`}
                                                onClick={() => setSessionFilter('active')}
                                            >
                                                Active Sessions ({sessionSummary?.active_sessions_count ?? 0})
                                            </button>
                                            <button
                                                className={`${styles.segmentButton} ${
                                                    sessionFilter === 'all' ? styles.segmentButtonActive : ''
                                                }`}
                                                onClick={() => setSessionFilter('all')}
                                            >
                                                All Sessions ({sessionSummary?.total_sessions ?? allSessions.length ?? 0})
                                            </button>
                                        </div>
                                    </div>

                                    {displayedSessions.length === 0 ? (
                                        <div className={styles.emptyState}>
                                            <FiMonitor style={{ fontSize: 36, opacity: 0.5 }} />
                                            <p>No {sessionFilter === 'active' ? 'active' : ''} sessions found for this user</p>
                                        </div>
                                    ) : (
                                        <div className={styles.tableContainer}>
                                            <table className={styles.analyticsTable}>
                                                <thead>
                                                    <tr>
                                                        <th>Session ID</th>
                                                        <th>Device & Browser</th>
                                                        <th>IP Address</th>
                                                        <th>Status</th>
                                                        <th>Last Active</th>
                                                        <th>Expires / Revoked</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {displayedSessions.map((s) => {
                                                        const status = getSessionStatus(s);
                                                        return (
                                                            <tr key={s.usersession_id}>
                                                                <td>
                                                                    <span className={styles.codeBadge}>{s.usersession_id}</span>
                                                                </td>
                                                                <td>
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                        {getDeviceIcon(s.device)}
                                                                        <span>
                                                                            {s.browser || 'Unknown'} on {s.operating_system || s.device || 'Desktop'}
                                                                        </span>
                                                                    </div>
                                                                </td>
                                                                <td>
                                                                    <span className={styles.codeBadge}>{s.ip_address || '—'}</span>
                                                                </td>
                                                                <td>
                                                                    <span
                                                                        className={`${styles.badge} ${SESSION_BADGE_CLASS[status] || styles.badgeWarning}`}
                                                                    >
                                                                        {SESSION_STATUS_LABELS[status] || 'Expired'}
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <span>{s.last_activity_at ? formatDateTime(s.last_activity_at) : '—'}</span>
                                                                </td>
                                                                <td>
                                                                    {s.revoked_at ? (
                                                                        <span style={{ color: 'var(--destructive)' }}>
                                                                            Revoked {formatDateTime(s.revoked_at)}
                                                                        </span>
                                                                    ) : s.expires_at ? (
                                                                        <span>{formatDateTime(s.expires_at)}</span>
                                                                    ) : (
                                                                        '—'
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tab 2: Login History */}
                            {activeTab === 'logins' && (
                                <div className={styles.tabContent}>
                                    {/* Breakdown row */}
                                    <div className={styles.breakdownSection}>
                                        <div className={styles.sectionTitle}>
                                            <FiGlobe />
                                            <span>Login Methods & Devices Distribution</span>
                                        </div>
                                        <div className={styles.pillsRow}>
                                            {Object.entries(loginSummary?.method_breakdown || {}).map(([method, count]) => (
                                                <div key={method} className={styles.pillItem}>
                                                    <span>{method.replace('_', ' ').toUpperCase()}</span>
                                                    <span className={styles.pillCount}>{count}</span>
                                                </div>
                                            ))}
                                            {Object.entries(loginSummary?.device_breakdown || {}).map(([device, count]) => (
                                                <div key={device} className={styles.pillItem}>
                                                    <span>{device}</span>
                                                    <span className={styles.pillCount}>{count}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Logins table */}
                                    {(!loginSummary?.recent_logins || loginSummary.recent_logins.length === 0) ? (
                                        <div className={styles.emptyState}>
                                            <FiLogIn style={{ fontSize: 36, opacity: 0.5 }} />
                                            <p>No login attempts recorded for this user</p>
                                        </div>
                                    ) : (
                                        <div className={styles.tableContainer}>
                                            <table className={styles.analyticsTable}>
                                                <thead>
                                                    <tr>
                                                        <th>Status</th>
                                                        <th>Method</th>
                                                        <th>Device & Browser</th>
                                                        <th>IP Address</th>
                                                        <th>Timestamp</th>
                                                        <th>Failure Reason</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {loginSummary.recent_logins.map((item) => (
                                                        <tr key={item.loginhistory_id}>
                                                            <td>
                                                                <span
                                                                    className={`${styles.badge} ${
                                                                        item.success ? styles.badgeSuccess : styles.badgeDanger
                                                                    }`}
                                                                >
                                                                    {item.success ? 'Success' : 'Failed'}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span className={styles.codeBadge}>
                                                                    {item.login_method || 'email_password'}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                    {getDeviceIcon(item.device)}
                                                                    <span>
                                                                        {item.browser || 'Unknown'} ({item.operating_system || item.device || 'Desktop'})
                                                                    </span>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span className={styles.codeBadge}>{item.ip_address || '—'}</span>
                                                            </td>
                                                            <td>
                                                                <span>{item.created_at ? formatDateTime(item.created_at) : '—'}</span>
                                                            </td>
                                                            <td>
                                                                <span style={{ color: item.failure_reason ? 'var(--destructive)' : 'var(--muted-foreground)' }}>
                                                                    {item.failure_reason || '—'}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tab 3: Security & Profile */}
                            {activeTab === 'security' && (
                                <div className={styles.tabContent}>
                                    <div className={styles.infoGrid}>
                                        {/* Security & Verification Card */}
                                        <div className={styles.infoCard}>
                                            <div className={styles.sectionTitle}>
                                                <FiLock />
                                                <span>Security & Verification</span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.infoLabel}>Password Authentication</span>
                                                <span className={styles.infoValue}>
                                                    {securitySummary?.has_usable_password ? (
                                                        <span className={`${styles.badge} ${styles.badgeSuccess}`}>
                                                            <FiCheckCircle /> Configured
                                                        </span>
                                                    ) : (
                                                        <span className={`${styles.badge} ${styles.badgeWarning}`}>
                                                            <FiAlertCircle /> OAuth Only
                                                        </span>
                                                    )}
                                                </span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.infoLabel}>Email Verified</span>
                                                <span className={styles.infoValue}>
                                                    {userData?.email_verified ? (
                                                        <span className={`${styles.badge} ${styles.badgeSuccess}`}>
                                                            <FiCheckCircle /> Verified ({userData.email_verified_at ? formatDateTime(userData.email_verified_at) : 'Yes'})
                                                        </span>
                                                    ) : (
                                                        <span className={`${styles.badge} ${styles.badgeDanger}`}>
                                                            <FiAlertCircle /> Unverified
                                                        </span>
                                                    )}
                                                </span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.infoLabel}>Phone Verified</span>
                                                <span className={styles.infoValue}>
                                                    {userData?.phone_verified ? (
                                                        <span className={`${styles.badge} ${styles.badgeSuccess}`}>
                                                            <FiCheckCircle /> Verified
                                                        </span>
                                                    ) : (
                                                        <span className={`${styles.badge} ${styles.badgeMuted}`}>
                                                            Unverified
                                                        </span>
                                                    )}
                                                </span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.infoLabel}>Terms Accepted (TC)</span>
                                                <span className={styles.infoValue}>
                                                    {userData?.tc ? 'Yes' : 'No'}
                                                </span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.infoLabel}>Total OTPs Requested</span>
                                                <span className={styles.infoValue}>
                                                    {securitySummary?.total_otps_requested ?? 0} ({securitySummary?.used_otps_count ?? 0} used)
                                                </span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.infoLabel}>Joined Life Hub</span>
                                                <span className={styles.infoValue}>
                                                    {userData?.created_at ? formatDateTime(userData.created_at) : '—'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Connected Social Accounts & Profile Card */}
                                        <div className={styles.infoCard}>
                                            <div className={styles.sectionTitle}>
                                                <FiGlobe />
                                                <span>Connected Social Providers</span>
                                            </div>
                                            {(!securitySummary?.social_accounts || securitySummary.social_accounts.length === 0) ? (
                                                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)' }}>
                                                    No external social accounts (Google, GitHub) connected to this profile.
                                                </p>
                                            ) : (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    {securitySummary.social_accounts.map((sa) => (
                                                        <div key={sa.socialaccount_id} className={styles.pillItem}>
                                                            {getProviderIcon(sa.provider_slug)}
                                                            <span style={{ fontWeight: 600 }}>{sa.provider}</span>
                                                            <span style={{ fontSize: '11px', color: 'var(--muted-foreground)', marginLeft: 'auto' }}>
                                                                Linked {sa.created_at ? formatDateTime(sa.created_at) : ''}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            <div className={styles.sectionTitle} style={{ marginTop: 'var(--spacing-3)' }}>
                                                <FiUser />
                                                <span>Personal Profile Metadata</span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.infoLabel}>Headline</span>
                                                <span className={styles.infoValue}>
                                                    {userData?.profile?.headline || '—'}
                                                </span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.infoLabel}>Date of Birth</span>
                                                <span className={styles.infoValue}>
                                                    {userData?.profile?.date_of_birth ? formatDateTime(userData.profile.date_of_birth) : '—'}
                                                </span>
                                            </div>
                                            <div className={styles.infoRow}>
                                                <span className={styles.infoLabel}>Location</span>
                                                <span className={styles.infoValue}>
                                                    {[
                                                        userData?.profile?.location?.district,
                                                        userData?.profile?.location?.state,
                                                        userData?.profile?.location?.country,
                                                    ].filter(Boolean).join(', ') || '—'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className={styles.modalFooter}>
                    <Button variant="outline" onClick={onClose}>
                        Close
                    </Button>
                </div>
            </div>
        </div>
    );
}
