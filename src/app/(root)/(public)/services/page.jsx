'use client';

/**
 * Our Services (`/services`)
 * Uses the unified PageLayout scenic banner, interactive modular cards with
 * vector icons, and shared Button components for navigation CTAs.
 */

import { useRouter } from 'next/navigation';
import {
    FiBarChart2,
    FiCompass,
    FiFileText,
    FiLayers,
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

const SERVICES = [
    {
        title: 'Travel Spot Management',
        description:
            'Create, organize, and maintain destination profiles with categories, visiting timings, entry fees, and location hierarchy.',
        icon: FiMap,
    },
    {
        title: 'Curated Destination Discovery',
        description:
            'Browse heritage forts, temples, lakes, and scenic viewpoints with category pills and instant district filtering.',
        icon: FiSearch,
    },
    {
        title: 'India Pincode Directory',
        description:
            'Look up postal PIN codes down to sub-districts and villages or reverse-search full administrative metadata from any 6-digit code.',
        icon: FiMapPin,
    },
    {
        title: 'Portfolio & Resume Studio',
        description:
            'Build polished public developer portfolios and structured resumes with reusable themes, live previews, and snapshots.',
        icon: FiFileText,
    },
    {
        title: 'Location & Traffic Analytics',
        description:
            'Monitor popular destinations, view trends, authentication health, and platform activity via unified dashboards.',
        icon: FiBarChart2,
    },
    {
        title: 'Responsive Cross-Device UI',
        description:
            'Consistent dark and light theme experience crafted to work cleanly from compact mobile screens up to wide desktop monitors.',
        icon: FiSmartphone,
    },
];

export default function ServicesPage() {
    const router = useRouter();
    const { data: summaryResponse } = useGetPublicHomeSummaryQuery();
    const stats = summaryResponse?.data?.stats || DEFAULT_PUBLIC_SUMMARY.stats;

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
                <div className={styles.servicesGrid}>
                    {SERVICES.map((service) => {
                        const Icon = service.icon;
                        return (
                            <article key={service.title} className={styles.serviceCard}>
                                <span className={styles.serviceIconWrap}>
                                    <Icon size={22} />
                                </span>
                                <h2 className={styles.serviceTitle}>{service.title}</h2>
                                <p className={styles.serviceDescription}>{service.description}</p>
                            </article>
                        );
                    })}
                </div>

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
                    </div>
                </section>
            </div>
        </PageLayout>
    );
}
