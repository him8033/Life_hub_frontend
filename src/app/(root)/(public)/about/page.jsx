'use client';

/**
 * About LifeHub (`/about`)
 * Uses the unified PageLayout scenic banner with live directory figures,
 * core mission/vision/values pillars, and direct platform links.
 */

import { useRouter } from 'next/navigation';
import { FiCompass, FiEye, FiMapPin, FiShield, FiTarget } from 'react-icons/fi';

import PageLayout from '@/components/layout/PageLayout';
import Button from '@/components/common/buttons/Button';
import { useGetPublicHomeSummaryQuery } from '@/services/api/publicApi';
import { DEFAULT_PUBLIC_SUMMARY } from '@/components/landing/LandingData';
import { ROUTES } from '@/routes/routes.constants';
import styles from '@/styles/pages/About.module.css';

const PILLARS = [
    {
        title: 'Our Mission',
        icon: FiTarget,
        description:
            'Make discovering India’s cultural landmarks, local geography, and heritage trails effortless through structured, verified travel intelligence.',
    },
    {
        title: 'Our Vision',
        icon: FiEye,
        description:
            'Bridge destination discovery, nationwide postal accuracy, and digital creator showcases on one cohesive platform built for explorers and builders.',
    },
    {
        title: 'Our Values',
        icon: FiShield,
        description:
            'Prioritize accurate civic and location data, accessible speed on every device, respectful storytelling, and clean engineering without clutter.',
    },
];

export default function AboutPage() {
    const router = useRouter();
    const { data: summaryResponse } = useGetPublicHomeSummaryQuery();
    const stats = summaryResponse?.data?.stats || DEFAULT_PUBLIC_SUMMARY.stats;

    return (
        <PageLayout
            heroEyebrow="About LifeHub"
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
                <div className={styles.contentGrid}>
                    {PILLARS.map((pillar) => {
                        const Icon = pillar.icon;
                        return (
                            <article key={pillar.title} className={styles.contentCard}>
                                <span className={styles.cardIconWrap}>
                                    <Icon size={20} />
                                </span>
                                <h2>{pillar.title}</h2>
                                <p>{pillar.description}</p>
                            </article>
                        );
                    })}
                </div>

                <section className={styles.highlightsPanel}>
                    <div className={styles.highlightsCopy}>
                        <h2 className={styles.highlightsTitle}>
                            Structured Local Data, Ready to Explore
                        </h2>
                        <p className={styles.highlightsDesc}>
                            From PIN code lookups down to village and sub-district levels to
                            curated heritage listings across {Number(stats.total_states || 36)}{' '}
                            states and union territories, every record in LifeHub is organized for
                            fast search and practical trip planning.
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
                            onClick={() => router.push(ROUTES.PUBLIC.PINCODE_FINDER)}
                        >
                            Open Pincode Finder
                        </Button>
                    </div>
                </section>
            </div>
        </PageLayout>
    );
}
