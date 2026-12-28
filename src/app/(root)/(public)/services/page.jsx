'use client';

/**
 * Our Services (`/services`)
 * Features the unified scenic PageLayout banner, actionable platform module
 * cards with direct route links, explorer vs creator workflows, and shared CTAs.
 */

import { useRouter } from 'next/navigation';
import {
    FiArrowRight,
    FiBarChart2,
    FiCheckCircle,
    FiCompass,
    FiFileText,
    FiLayers,
    FiMail,
    FiMap,
    FiMapPin,
    FiSearch,
    FiSmartphone,
} from 'react-icons/fi';

import PageLayout from '@/components/layout/PageLayout';
import Button from '@/components/common/buttons/Button';
import { useGetPublicHomeSummaryQuery } from '@/services/api/publicApi';
import { DEFAULT_PUBLIC_SUMMARY } from '@/components/landing/LandingData';
import { ROUTES } from '@/routes/routes.constants';
import styles from '@/styles/pages/Services.module.css';

export default function ServicesPage() {
    const router = useRouter();
    const { data: summaryResponse } = useGetPublicHomeSummaryQuery();
    const stats = summaryResponse?.data?.stats || DEFAULT_PUBLIC_SUMMARY.stats;

    const services = [
        {
            tag: 'Discovery Engine',
            title: 'Curated Destination Discovery',
            description:
                'Browse temples, forts, trails, and scenic spots with category filtering, district-level search, timings, and fee transparency.',
            bullets: ['Instant district & category filters', 'Seamless infinite cursor feed'],
            icon: FiSearch,
            actionLabel: 'Browse Travel Spots',
            href: ROUTES.PUBLIC.TRAVELSPOTS,
        },
        {
            tag: 'Postal Atlas',
            title: 'India Pincode & Village Lookup',
            description:
                'Search verified PIN codes by State, District, Sub-district & Village or reverse-lookup localities from any 6-digit PIN code.',
            bullets: ['One-click copy PIN code utility', 'Urban vs rural post classification'],
            icon: FiMapPin,
            actionLabel: 'Open Pincode Finder',
            href: ROUTES.PUBLIC.LOCATIONFINDER,
        },
        {
            tag: 'Travel CMS',
            title: 'Travel Spot Management',
            description:
                'Authorized contributors and admins can publish destinations, upload imagery, map categories, and monitor visitor interest.',
            bullets: ['Role-based editorial permissions', 'Full category & location linking'],
            icon: FiMap,
            actionLabel: 'Manage in Dashboard',
            href: ROUTES.DASHBOARD.TRAVELSPOT.LIST,
        },
        {
            tag: 'Creator Suite',
            title: 'Portfolio & Resume Studio',
            description:
                'Design public developer portfolios and print-ready resumes powered by reusable themes, dynamic sections, and snapshots.',
            bullets: ['Live preview & public slug URLs', 'Profile snapshots & version control'],
            icon: FiFileText,
            actionLabel: 'Open Portfolio Studio',
            href: ROUTES.DASHBOARD.PORTFOLIO.PORTFOLIO.LIST,
        },
        {
            tag: 'Insights',
            title: 'Platform & Workspace Analytics',
            description:
                'Monitor login trends, active sessions, OTP verification states, and cross-module engagement inside unified visual charts.',
            bullets: ['Real-time security & session audit', 'Scoped personal & admin views'],
            icon: FiBarChart2,
            actionLabel: 'View Analytics Dashboard',
            href: ROUTES.DASHBOARD.HOME,
        },
        {
            tag: 'Experience',
            title: 'Adaptive Cross-Device UI',
            description:
                'Unified design system built with shared form controls, light/dark modes, and responsive full-width grids across every screen.',
            bullets: ['Mobile-first compact filter controls', 'Consistent keyboard accessibility'],
            icon: FiSmartphone,
            actionLabel: 'Learn About LifeHub',
            href: ROUTES.PUBLIC.ABOUT,
        },
    ];

    return (
        <PageLayout
            heroEyebrow="Platform Capabilities"
            heroEyebrowIcon={<FiLayers size={12} />}
            heroTitle="Everything You Need to Explore & Build"
            heroDescription="From curated travel directories and nationwide postal code lookup to interactive portfolio and resume tools — built for fast day-to-day workflows."
            heroImage="/images/banners/services-banner.jpg"
            heroImageAlt="Sunlit Indian heritage courtyard veranda looking out toward serene lake and morning hills"
            heroStats={[
                { value: '6', label: 'Core Modules' },
                { value: Number(stats.total_states || 36), label: 'States Covered' },
                {
                    value: Number(stats.total_spots || 1385).toLocaleString('en-IN'),
                    label: 'Destinations',
                },
            ]}
        >
            <div className={styles.servicesStack}>
                {/* ── Core Modules Grid ── */}
                <section>
                    <div className={styles.sectionHeaderRow}>
                        <h2 className={styles.sectionHeading}>Platform Suite</h2>
                        <p className={styles.sectionSubheading}>
                            Click any capability to launch it directly
                        </p>
                    </div>
                    <div className={styles.servicesGrid} style={{ marginTop: 'var(--spacing-4)' }}>
                        {services.map((service) => {
                            const Icon = service.icon;
                            return (
                                <article key={service.title} className={styles.serviceCard}>
                                    <div className={styles.cardTop}>
                                        <span className={styles.serviceIconWrap}>
                                            <Icon size={20} />
                                        </span>
                                        <span className={styles.moduleTag}>{service.tag}</span>
                                    </div>
                                    <h3 className={styles.serviceTitle}>{service.title}</h3>
                                    <p className={styles.serviceDescription}>{service.description}</p>
                                    <ul className={styles.featureList}>
                                        {service.bullets.map((bullet) => (
                                            <li key={bullet} className={styles.featureItem}>
                                                <FiCheckCircle
                                                    size={13}
                                                    className={styles.featureIcon}
                                                />
                                                <span>{bullet}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className={styles.cardActionRow}>
                                        <button
                                            type="button"
                                            className={styles.inlineActionLink}
                                            onClick={() => router.push(service.href)}
                                        >
                                            <span>{service.actionLabel}</span>
                                            <FiArrowRight size={13} />
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>

                {/* ── Audience Tracks ── */}
                <section className={styles.tracksGrid}>
                    <div className={styles.trackCard}>
                        <div>
                            <span className={styles.trackEyebrow}>For Public Visitors</span>
                            <h2 className={styles.trackTitle}>Fast Lookup Without Friction</h2>
                        </div>
                        <div className={styles.trackBullets}>
                            <div className={styles.trackBullet}>
                                <FiCheckCircle size={15} className={styles.featureIcon} />
                                <span>
                                    <strong>Open Access Discovery:</strong> Search{' '}
                                    {Number(stats.total_spots || 1385).toLocaleString('en-IN')}+
                                    verified Indian destinations and nearby spots without signing in.
                                </span>
                            </div>
                            <div className={styles.trackBullet}>
                                <FiCheckCircle size={15} className={styles.featureIcon} />
                                <span>
                                    <strong>Instant Pincode Verification:</strong> Resolve post
                                    offices and rural/urban area categories in two clicks.
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className={styles.trackCard}>
                        <div>
                            <span className={styles.trackEyebrow}>For Creators &amp; Teams</span>
                            <h2 className={styles.trackTitle}>Structured Dashboard Workspace</h2>
                        </div>
                        <div className={styles.trackBullets}>
                            <div className={styles.trackBullet}>
                                <FiCheckCircle size={15} className={styles.featureIcon} />
                                <span>
                                    <strong>Showcase Your Work:</strong> Publish interactive resumes
                                    and portfolios with dedicated slug URLs and snapshot history.
                                </span>
                            </div>
                            <div className={styles.trackBullet}>
                                <FiCheckCircle size={15} className={styles.featureIcon} />
                                <span>
                                    <strong>Session-Protected Security:</strong> JWT silent re-auth,
                                    RBAC permissions, OTP flows, and real-time session auditing.
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Bottom CTA Panel ── */}
                <section className={styles.ctaSection}>
                    <div className={styles.ctaCopy}>
                        <h2 className={styles.ctaTitle}>Ready to Get Started?</h2>
                        <p className={styles.ctaDescription}>
                            Create an account to manage custom travel listings and portfolios, or
                            start browsing India&apos;s verified destinations right away.
                        </p>
                    </div>

                    <div className={styles.ctaButtons}>
                        <Button
                            variant="primary"
                            size="md"
                            onClick={() => router.push(ROUTES.AUTH.REGISTER)}
                        >
                            Sign Up Free
                        </Button>
                        <Button
                            variant="outline"
                            size="md"
                            icon={<FiCompass size={16} />}
                            onClick={() => router.push(ROUTES.PUBLIC.TRAVELSPOTS)}
                        >
                            Browse Destinations
                        </Button>
                        <Button
                            variant="outline"
                            size="md"
                            icon={<FiMail size={16} />}
                            onClick={() => router.push(ROUTES.PUBLIC.CONTACT)}
                        >
                            Contact Team
                        </Button>
                    </div>
                </section>
            </div>
        </PageLayout>
    );
}
