'use client';

import Link from 'next/link';
import { ROUTES } from '@/routes/routes.constants';
import { useSiteSettings, useSiteVariable } from '@/context/SiteSettingsContext';
import styles from '@/styles/auth/AuthLayout.module.css';

export default function AuthLayout({
    children,
    title,
    subtitle,
    showFooter = true,
    footerProps = {},
    maxWidth = '400px',
    className = '',
}) {
    const currentYear = new Date().getFullYear();
    const { site } = useSiteSettings();
    const siteName = site?.name || 'LifeHub';
    const siteTagline =
        site?.tagline ||
        'Unified platform for travel discovery, locations, and personal portfolios.';
    const lightLogoUrl = site?.logo_url || '';
    const darkLogoUrl = site?.dark_logo_url || '';
    const hasBothLogos = Boolean(lightLogoUrl && darkLogoUrl);
    const supportEmail = site?.support_email || site?.contact_email || '';

    const copyrightTemplate = useSiteVariable(
        'copyright_text',
        '© {year} {site_name}. All rights reserved.'
    );
    const copyrightText = String(copyrightTemplate)
        .replaceAll('{year}', String(currentYear))
        .replaceAll('{site_name}', siteName);

    const renderLogo = () => (
        <Link href={ROUTES.PUBLIC.HOME} className={styles.brandLogoLink} aria-label={siteName}>
            {lightLogoUrl || darkLogoUrl ? (
                <div className={styles.brandLogoWrap}>
                    {lightLogoUrl && (
                        <img
                            src={lightLogoUrl}
                            alt={siteName}
                            className={`${styles.brandLogoImg} ${
                                hasBothLogos ? styles.brandLogoLightWithDark : ''
                            }`}
                        />
                    )}
                    {darkLogoUrl && (
                        <img
                            src={darkLogoUrl}
                            alt={siteName}
                            className={`${styles.brandLogoImg} ${
                                hasBothLogos ? styles.brandLogoDark : ''
                            }`}
                        />
                    )}
                </div>
            ) : (
                <div className={styles.brandLogoMonogram} aria-hidden="true">
                    {siteName.charAt(0).toUpperCase()}
                </div>
            )}
        </Link>
    );

    const renderFooterLinks = (linkClass, sepClass) => (
        <>
            <Link href="/privacy" className={linkClass}>Privacy</Link>
            <span className={sepClass}>•</span>
            <Link href="/terms" className={linkClass}>Terms</Link>
            <span className={sepClass}>•</span>
            <Link href={ROUTES.PUBLIC.CONTACT} className={linkClass}>Contact</Link>
            {supportEmail && (
                <>
                    <span className={sepClass}>•</span>
                    <a href={`mailto:${supportEmail}`} className={linkClass}>
                        {supportEmail}
                    </a>
                </>
            )}
        </>
    );

    return (
        <div className={`${styles.authContainer} ${className}`}>
            {/* Left Side - Branding with Footer */}
            <div className={styles.brandSide}>
                <div className={styles.brandContent}>
                    {renderLogo()}
                    <Link href={ROUTES.PUBLIC.HOME} className={styles.brandNameLink}>
                        <h1 className={styles.brandName}>{siteName}</h1>
                    </Link>
                    <p className={styles.brandTagline}>{siteTagline}</p>

                    <div className={styles.brandFeatures}>
                        <div className={styles.featureItem}>
                            <span className={styles.featureIcon}>✓</span>
                            <span>Discover amazing travel spots</span>
                        </div>
                        <div className={styles.featureItem}>
                            <span className={styles.featureIcon}>✓</span>
                            <span>Manage your favorite destinations</span>
                        </div>
                        <div className={styles.featureItem}>
                            <span className={styles.featureIcon}>✓</span>
                            <span>Share experiences with community</span>
                        </div>
                    </div>

                    {/* Footer - Only visible on desktop */}
                    {showFooter && (
                        <div className={styles.brandFooter}>
                            <p className={styles.copyright}>{copyrightText}</p>
                            <div className={styles.footerLinks}>
                                {renderFooterLinks(styles.footerLink, styles.footerSeparator)}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Side - Form Only */}
            <div className={styles.formSide}>
                <div className={styles.formWrapper} style={{ maxWidth }}>
                    {/* Form Header inside form section */}
                    <div className={styles.formHeader}>
                        <h2 className={styles.formTitle}>{title}</h2>
                        {subtitle && <p className={styles.formSubtitle}>{subtitle}</p>}
                    </div>

                    {/* Form Content */}
                    <div className={styles.authCard}>{children}</div>

                    {/* Mobile Footer - Only visible on mobile */}
                    {showFooter && (
                        <div className={styles.mobileFooter}>
                            <p className={styles.mobileCopyright}>{copyrightText}</p>
                            <div className={styles.mobileFooterLinks}>
                                {renderFooterLinks(
                                    styles.mobileFooterLink,
                                    styles.mobileFooterSeparator
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
