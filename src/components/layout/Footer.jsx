'use client';

import Link from 'next/link';
import styles from '@/styles/layout/Footer.module.css';
import { ROUTES } from '@/routes/routes.constants';
import { useSiteSettings, useSiteVariable } from '@/context/SiteSettingsContext';
import {
    FaClock,
    FaFacebook,
    FaGithub,
    FaInstagram,
    FaLinkedin,
    FaMailBulk,
    FaMapMarkerAlt,
    FaPhoneAlt,
    FaTwitter,
    FaWhatsapp,
    FaYoutube,
} from 'react-icons/fa';

export default function Footer() {
    const currentYear = new Date().getFullYear();
    const { site } = useSiteSettings();
    const siteName = site?.name || 'LifeHub';
    const footerDescription = useSiteVariable(
        'footer_description',
        site?.tagline ||
            'Your one-stop solution for managing travel experiences and discovering amazing destinations across India.'
    );
    const copyrightTemplate = useSiteVariable(
        'copyright_text',
        '© {year} {site_name}. All rights reserved.'
    );
    const copyrightText = String(copyrightTemplate)
        .replaceAll('{year}', String(currentYear))
        .replaceAll('{site_name}', siteName);

    const contactEmail = site?.contact_email || site?.support_email || 'info@lifehub.com';
    const contactPhone = useSiteVariable('contact_phone', '+91 98765 43210');
    const contactAddress = useSiteVariable('contact_address', '123 Travel Street, Connaught Place');
    const contactCity = useSiteVariable('contact_city', 'New Delhi - 110001, India');
    const businessHours = useSiteVariable('business_hours', 'Mon - Fri: 9:00 AM - 6:00 PM IST');

    const facebookUrl = useSiteVariable('social_facebook_url', '');
    const twitterUrl = useSiteVariable('social_twitter_url', '');
    const instagramUrl = useSiteVariable('social_instagram_url', '');
    const linkedinUrl = useSiteVariable('social_linkedin_url', '');
    const youtubeUrl = useSiteVariable('social_youtube_url', '');
    const githubUrl = useSiteVariable('social_github_url', '');
    const whatsappUrl = useSiteVariable('social_whatsapp_url', '');

    const socialLinks = [
        { icon: FaFacebook, href: facebookUrl, label: 'Facebook' },
        { icon: FaTwitter, href: twitterUrl, label: 'Twitter' },
        { icon: FaInstagram, href: instagramUrl, label: 'Instagram' },
        { icon: FaLinkedin, href: linkedinUrl, label: 'LinkedIn' },
        { icon: FaYoutube, href: youtubeUrl, label: 'YouTube' },
        { icon: FaGithub, href: githubUrl, label: 'GitHub' },
        { icon: FaWhatsapp, href: whatsappUrl, label: 'WhatsApp' },
    ].filter((social) => typeof social.href === 'string' && /^https?:\/\//i.test(social.href.trim()));

    const fullAddress = [contactAddress, contactCity].filter(Boolean).join(', ');

    return (
        <footer className={styles.footer}>
            <div className={styles.footerContainer}>
                {/* Top Section */}
                <div className={styles.footerTop}>
                    {/* Company Info */}
                    <div className={styles.footerSection}>
                        <h3 className={styles.footerTitle}>{siteName}</h3>
                        <p className={styles.footerDescription}>{footerDescription}</p>
                        {socialLinks.length > 0 && (
                            <div className={styles.socialLinks}>
                                {socialLinks.map((social) => (
                                    <a
                                        key={social.label}
                                        href={social.href}
                                        className={styles.socialLink}
                                        aria-label={social.label}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <social.icon />
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Quick Links */}
                    <div className={styles.footerSection}>
                        <h4 className={styles.footerSubtitle}>Quick Links</h4>
                        <ul className={styles.footerLinks}>
                            <li><Link href={ROUTES.PUBLIC.HOME} className={styles.footerLink}>Home</Link></li>
                            <li><Link href={ROUTES.PUBLIC.TRAVELSPOTS} className={styles.footerLink}>Travel Spots</Link></li>
                            <li><Link href="/about" className={styles.footerLink}>About Us</Link></li>
                            <li><Link href="/services" className={styles.footerLink}>Services</Link></li>
                            <li><Link href="/contact" className={styles.footerLink}>Contact</Link></li>
                            <li><Link href="/blog" className={styles.footerLink}>Blog</Link></li>
                        </ul>
                    </div>

                    {/* Services */}
                    <div className={styles.footerSection}>
                        <h4 className={styles.footerSubtitle}>Services</h4>
                        <ul className={styles.footerLinks}>
                            <li><Link href="/dashboard/travelspots" className={styles.footerLink}>Travel Spot Management</Link></li>
                            <li><Link href="#" className={styles.footerLink}>Travel Planning</Link></li>
                            <li><Link href="#" className={styles.footerLink}>Destination Guides</Link></li>
                            <li><Link href="#" className={styles.footerLink}>Trip Reviews</Link></li>
                            <li><Link href="#" className={styles.footerLink}>Custom Itineraries</Link></li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className={styles.footerSection}>
                        <h4 className={styles.footerSubtitle}>Contact Us</h4>
                        <ul className={styles.contactInfo}>
                            {fullAddress && (
                                <li className={styles.contactItem}>
                                    <span className={styles.contactIcon}><FaMapMarkerAlt /></span>
                                    <span>{fullAddress}</span>
                                </li>
                            )}
                            {contactPhone && (
                                <li className={styles.contactItem}>
                                    <span className={styles.contactIcon}><FaPhoneAlt /></span>
                                    <span>{contactPhone}</span>
                                </li>
                            )}
                            {contactEmail && (
                                <li className={styles.contactItem}>
                                    <span className={styles.contactIcon}><FaMailBulk /></span>
                                    <span>{contactEmail}</span>
                                </li>
                            )}
                            {businessHours && (
                                <li className={styles.contactItem}>
                                    <span className={styles.contactIcon}><FaClock /></span>
                                    <span>{businessHours}</span>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className={styles.footerBottom}>
                    <p className={styles.copyright}>{copyrightText}</p>
                    <div className={styles.legalLinks}>
                        <Link href="/privacy" className={styles.legalLink}>Privacy Policy</Link>
                        <Link href="/terms" className={styles.legalLink}>Terms of Service</Link>
                        <Link href="/cookies" className={styles.legalLink}>Cookie Policy</Link>
                        <Link href="/sitemap" className={styles.legalLink}>Sitemap</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
