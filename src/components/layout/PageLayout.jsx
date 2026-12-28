'use client';

/**
 * Shared PageLayout Component
 * Renders the standardized full-width scenic editorial banner (title, description,
 * background photography, optional eyebrow, and optional compact stats strip)
 * followed by a full-width content area cleanly aligned to viewport gutters.
 */

import styles from '@/styles/layout/PageLayout.module.css';

export default function PageLayout({
    children,
    heroEyebrow = '',
    heroEyebrowIcon = null,
    heroTitle = '',
    heroDescription = '',
    heroSubtitle = '',
    heroImage = '/images/banners/travelspots-banner.jpg',
    heroImageAlt = 'Scenic panorama of Indian landmarks and landscapes',
    heroStats = [],
    showHero = true,
    fullWidth = false,
    containerClass = '',
    contentClass = '',
}) {
    const resolvedDescription = heroDescription || heroSubtitle;
    const validStats = Array.isArray(heroStats) ? heroStats.filter(Boolean) : [];

    return (
        <div className={`${styles.pageRoot} ${containerClass}`}>
            {showHero && (
                <section className={styles.bannerSection}>
                    {heroImage && (
                        <div className={styles.bannerMediaWrap} aria-hidden="true">
                            <img
                                src={heroImage}
                                alt={heroImageAlt}
                                className={styles.bannerImage}
                                loading="eager"
                            />
                        </div>
                    )}

                    <div className={styles.bannerInner}>
                        <div className={styles.bannerContent}>
                            {heroEyebrow && (
                                <span className={styles.bannerEyebrow}>
                                    {heroEyebrowIcon}
                                    <span>{heroEyebrow}</span>
                                </span>
                            )}

                            {heroTitle && <h1 className={styles.bannerTitle}>{heroTitle}</h1>}

                            {resolvedDescription && (
                                <p className={styles.bannerDesc}>{resolvedDescription}</p>
                            )}

                            {validStats.length > 0 && (
                                <div className={styles.bannerStats}>
                                    {validStats.map((stat, idx) => (
                                        <span
                                            key={`${stat.label}-${idx}`}
                                            className={styles.statCluster}
                                        >
                                            {idx > 0 && <span className={styles.metaDivider} />}
                                            <span className={styles.metaStatItem}>
                                                <span className={styles.metaStatValue}>
                                                    {stat.value}
                                                </span>
                                                <span className={styles.metaStatLabel}>
                                                    {stat.label}
                                                </span>
                                            </span>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}

            <div
                className={`${fullWidth ? styles.contentWrapperFlush : styles.contentWrapper} ${contentClass}`}
            >
                {children}
            </div>
        </div>
    );
}
