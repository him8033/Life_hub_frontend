'use client';

/**
 * About LifeHub (`/about`)
 * Shares the unified PageLayout scenic banner, followed by an editorial story +
 * live directory metrics bento, Mission/Vision/Values cards, curation process steps,
 * and cross-module exploration links.
 */

import { useRouter } from 'next/navigation';
import {
    FiCheckCircle,
    FiCompass,
    FiDatabase,
    FiEye,
    FiGlobe,
    FiLayers,
    FiMail,
    FiMapPin,
    FiShield,
    FiTarget,
} from 'react-icons/fi';

import PageLayout from '@/components/layout/PageLayout';
import Button from '@/components/common/buttons/Button';
import { usePublicHomeSummary, useSiteSettings } from '@/context/SiteSettingsContext';
import { DEFAULT_PUBLIC_SUMMARY } from '@/components/landing/LandingData';
import { ROUTES } from '@/routes/routes.constants';
import styles from '@/styles/pages/About.module.css';

const PILLARS = [
    {
        num: '01',
        title: 'Our Mission',
        icon: FiTarget,
        description:
            'Make discovering India’s cultural landmarks, local geography, and heritage trails effortless through structured, verified travel intelligence.',
    },
    {
        num: '02',
        title: 'Our Vision',
        icon: FiEye,
        description:
            'Bridge destination discovery, nationwide postal accuracy, and digital creator showcases on one cohesive platform built for explorers and builders.',
    },
    {
        num: '03',
        title: 'Our Values',
        icon: FiShield,
        description:
            'Prioritize accurate civic and location data, accessible speed on every device, respectful storytelling, and clean engineering without clutter.',
    },
];

const CURATION_STEPS = [
    {
        badge: 'Step 01 · Hierarchy',
        title: 'Structured Nationwide Geography',
        desc: 'Every destination and post office anchors cleanly to verified state, district, sub-district, village, and PIN records.',
    },
    {
        badge: 'Step 02 · Metadata',
        title: 'Practical Visitor Context',
        desc: 'Curated summaries, entry fees, visiting hours, and multi-tag categories let travelers compare places in seconds.',
    },
    {
        badge: 'Step 03 · Speed',
        title: 'Fast Responsive Discovery',
        desc: 'Cursor-paginated directories and adaptive dark/light themes keep browsing instant on phones, tablets, and desktops.',
    },
];

export default function AboutPage() {
    const router = useRouter();
    const { site } = useSiteSettings();
    const summary = usePublicHomeSummary();
    const stats = summary?.stats || DEFAULT_PUBLIC_SUMMARY.stats;
    const siteName = site?.name || 'LifeHub';

    const footprintMetrics = [
        {
            icon: FiCompass,
            value: Number(stats.total_spots || 1385).toLocaleString('en-IN'),
            label: 'Travel Destinations',
            hint: 'Monuments, temples, forts & viewpoints',
        },
        {
            icon: FiLayers,
            value: Number(stats.total_categories || 138).toLocaleString('en-IN'),
            label: 'Curated Categories',
            hint: 'Structured tags across India regions',
        },
        {
            icon: FiMapPin,
            value: Number(stats.total_pincodes || 673526).toLocaleString('en-IN'),
            label: 'Postal & Village Links',
            hint: 'Nationwide 6-digit PIN lookup coverage',
        },
        {
            icon: FiGlobe,
            value: `${Number(stats.total_districts || 782).toLocaleString('en-IN')}+`,
            label: 'Districts Covered',
            hint: `Across ${Number(stats.total_states || 36)} States & Union Territories`,
        },
    ];

    return (
        <PageLayout
            heroEyebrow={`About ${siteName}`}
            heroEyebrowIcon={<FiCompass size={12} />}
            heroTitle="Built to Simplify India Travel & Discovery"
            heroDescription="We connect explorers with verified heritage monuments, nationwide rural-to-metro location lookup, and creator portfolio tools in one unified workspace."
            heroImage="/images/banners/about-banner.jpg"
            heroImageAlt="Travelers overlooking an Indian river sunrise through heritage sandstone colonnade arches"
            heroStats={[
                {
                    value: Number(stats.total_spots || 1385).toLocaleString('en-IN'),
                    label: 'Spots',
                },
                {
                    value: Number(stats.total_categories || 138).toLocaleString('en-IN'),
                    label: 'Categories',
                },
                {
                    value: Number(stats.total_states || 36),
                    label: 'States & UTs',
                },
            ]}
        >
            <div className={styles.aboutStack}>
                {/* ── Editorial Story + Live Metrics Bento ── */}
                <section className={styles.storySection}>
                    <div className={styles.storyCard}>
                        <div>
                            <span className={styles.sectionEyebrow}>Who We Are</span>
                            <h2 className={styles.storyTitle}>
                                One organized directory replacing scattered travel &amp; civic tabs.
                            </h2>
                        </div>
                        <p className={styles.storyText}>
                            Finding reliable local information across India often means bouncing
                            between outdated blogs for timings, separate government tables for PIN
                            codes, and disjointed tools for personal documentation. LifeHub unites
                            travel spot directories, India postal lookups down to village granularity,
                            and digital creator workspaces inside one cohesive platform.
                        </p>
                        <div className={styles.storyChecklist}>
                            <div className={styles.checkRow}>
                                <FiCheckCircle size={16} className={styles.checkIcon} />
                                <span>
                                    Multi-level India hierarchy linking State, District,
                                    Sub-district, Village &amp; PIN codes
                                </span>
                            </div>
                            <div className={styles.checkRow}>
                                <FiCheckCircle size={16} className={styles.checkIcon} />
                                <span>
                                    Consistent travel metadata with entry fees, visiting hours &amp;
                                    scenic context
                                </span>
                            </div>
                            <div className={styles.checkRow}>
                                <FiCheckCircle size={16} className={styles.checkIcon} />
                                <span>
                                    Modular auth &amp; RBAC architecture protecting creator portfolios
                                    and admin insights
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className={styles.numbersBento}>
                        {footprintMetrics.map((metric) => {
                            const Icon = metric.icon;
                            return (
                                <div key={metric.label} className={styles.metricTile}>
                                    <span className={styles.metricIconWrap}>
                                        <Icon size={18} />
                                    </span>
                                    <div>
                                        <div className={styles.metricValue}>{metric.value}</div>
                                        <div className={styles.metricLabel}>{metric.label}</div>
                                    </div>
                                    <p className={styles.metricHint}>{metric.hint}</p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* ── Mission / Vision / Values Pillars ── */}
                <section>
                    <div className={styles.sectionHeaderRow}>
                        <h2 className={styles.sectionHeading}>What Drives LifeHub</h2>
                        <p className={styles.sectionSubheading}>
                            Core principles guiding our product &amp; data architecture
                        </p>
                    </div>
                    <div className={styles.contentGrid} style={{ marginTop: 'var(--spacing-4)' }}>
                        {PILLARS.map((pillar) => {
                            const Icon = pillar.icon;
                            return (
                                <article key={pillar.title} className={styles.contentCard}>
                                    <div className={styles.cardTopRow}>
                                        <span className={styles.cardIconWrap}>
                                            <Icon size={20} />
                                        </span>
                                        <span className={styles.cardIndexTag}>{pillar.num}</span>
                                    </div>
                                    <h2>{pillar.title}</h2>
                                    <p>{pillar.description}</p>
                                </article>
                            );
                        })}
                    </div>
                </section>

                {/* ── How We Organize Data ── */}
                <section>
                    <div className={styles.sectionHeaderRow}>
                        <h2 className={styles.sectionHeading}>How Data Comes Together</h2>
                        <span className={styles.sectionSubheading}>
                            <FiDatabase
                                size={13}
                                style={{ display: 'inline', marginRight: '4px', verticalAlign: '-2px' }}
                            />
                            Verified civic &amp; destination pipeline
                        </span>
                    </div>
                    <div className={styles.processBand} style={{ marginTop: 'var(--spacing-4)' }}>
                        {CURATION_STEPS.map((step) => (
                            <div key={step.badge} className={styles.processStep}>
                                <span className={styles.processBadge}>{step.badge}</span>
                                <h3 className={styles.processTitle}>{step.title}</h3>
                                <p className={styles.processDesc}>{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Bottom Action Strip ── */}
                <section className={styles.highlightsPanel}>
                    <div className={styles.highlightsCopy}>
                        <h2 className={styles.highlightsTitle}>
                            Ready to Explore the Directory?
                        </h2>
                        <p className={styles.highlightsDesc}>
                            Jump straight into India&apos;s curated landmarks, test reverse PIN code
                            lookup, or reach out to collaborate with us.
                        </p>
                    </div>

                    <div className={styles.highlightsActions}>
                        <Button
                            variant="primary"
                            size="md"
                            icon={<FiCompass size={16} />}
                            onClick={() => router.push(ROUTES.PUBLIC.TRAVELSPOTS)}
                        >
                            Explore Travel Spots
                        </Button>
                        <Button
                            variant="outline"
                            size="md"
                            icon={<FiMapPin size={16} />}
                            onClick={() => router.push(ROUTES.PUBLIC.LOCATIONFINDER)}
                        >
                            Open Pincode Finder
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
