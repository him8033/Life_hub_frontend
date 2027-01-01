'use client';

/**
 * Contact Us (`/contact`)
 * Uses the unified PageLayout scenic banner alongside quick-copy support cards,
 * interactive topic preset chips, shared form controls, snackbar feedback,
 * and an expandable support FAQ grid.
 */

import { useState } from 'react';
import {
    FiCheck,
    FiChevronDown,
    FiClock,
    FiCopy,
    FiMail,
    FiMapPin,
    FiPhone,
    FiSend,
} from 'react-icons/fi';

import PageLayout from '@/components/layout/PageLayout';
import SimpleInput from '@/components/common/forms/SimpleInput';
import SimpleTextarea from '@/components/common/forms/SimpleTextarea';
import Button from '@/components/common/buttons/Button';
import { useSnackbar } from '@/context/SnackbarContext';
import { useSiteSettings, useSiteVariable } from '@/context/SiteSettingsContext';
import styles from '@/styles/pages/Contact.module.css';

const TOPICS = [
    'Destination Listing',
    'Pincode Data Update',
    'Portfolio & Resume',
    'Partnership Inquiry',
];

const SUPPORT_FAQS = [
    {
        q: 'How can I suggest a new travel spot or update timings?',
        a: 'Select "Destination Listing" above and share the place name, state/district, and updated visiting details. Our editorial team verifies entries promptly.',
    },
    {
        q: 'Where does the Pincode Finder data come from?',
        a: 'Locations map Indian states, districts, sub-districts, villages, and 6-digit PIN codes into a structured directory. Flag any mismatch via "Pincode Data Update".',
    },
    {
        q: 'Can anyone create a developer portfolio and resume?',
        a: 'Yes! Register for a free LifeHub account to build, customize, snapshot, and share public portfolio and resume links from your dashboard.',
    },
    {
        q: 'How quickly does support respond to inquiries?',
        a: 'Messages sent through this form or support@lifehub.com are typically answered within one business day (Mon–Fri, 9:00 AM – 6:00 PM IST).',
    },
];

export default function ContactPage() {
    const { showSuccess, showError } = useSnackbar();
    const { site } = useSiteSettings();
    const siteName = site?.name || 'LifeHub';
    const supportEmail = site?.support_email || 'support@lifehub.com';
    const contactEmail = site?.contact_email || 'info@lifehub.com';
    const contactPhone = useSiteVariable('contact_phone', '+91 98765 43210');
    const contactAddress = useSiteVariable('contact_address', '123 Travel Street, Connaught Place');
    const contactCity = useSiteVariable('contact_city', 'New Delhi, India 110001');
    const businessHours = useSiteVariable('business_hours', 'Mon–Fri, 9:00 AM – 6:00 PM IST');
    const responseSla = useSiteVariable('support_response_sla', '< 24h');
    const [copiedKey, setCopiedKey] = useState(null);
    const [selectedTopic, setSelectedTopic] = useState('');
    const [openFaqIndex, setOpenFaqIndex] = useState(0);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleTopicSelect = (topic) => {
        const isSame = selectedTopic === topic;
        const nextTopic = isSame ? '' : topic;
        setSelectedTopic(nextTopic);
        setFormData((prev) => ({
            ...prev,
            subject: nextTopic ? `${nextTopic}: ` : '',
        }));
    };

    const handleCopy = async (key, text, label) => {
        if (!navigator?.clipboard) return;
        try {
            await navigator.clipboard.writeText(text);
            setCopiedKey(key);
            showSuccess(`${label} copied to clipboard.`);
            setTimeout(() => setCopiedKey(null), 1600);
        } catch {
            // Ignore clipboard errors gracefully
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.subject.trim() ||
            !formData.message.trim()
        ) {
            showError('Please fill out all required fields before sending.');
            return;
        }
        showSuccess('Thank you for your message! Our team will get back to you shortly.');
        setSelectedTopic('');
        setFormData({
            name: '',
            email: '',
            subject: '',
            message: '',
        });
    };

    return (
        <PageLayout
            heroEyebrow="Support & Partnerships"
            heroEyebrowIcon={<FiMail size={12} />}
            heroTitle={`Get in Touch With the ${siteName} Team`}
            heroDescription="Have feedback on a destination listing, data correction, partnership inquiry, or technical question? Send us a message and our team will respond promptly."
            heroImage="/images/banners/contact-banner.jpg"
            heroImageAlt="Warm sunlit stone courtyard doorway overlooking pine-covered Indian hills at dusk"
            heroStats={[
                { value: contactCity.split(',')[0] || 'New Delhi', label: 'India HQ' },
                { value: 'Mon–Fri', label: '9am–6pm' },
                { value: responseSla, label: 'Response' },
            ]}
        >
            <div className={styles.contactStack}>
                <div className={styles.contactGrid}>
                    {/* Contact Info Column */}
                    <div className={styles.contactInfoSection}>
                        <div className={styles.infoIntro}>
                            <h2 className={styles.sectionTitle}>Reach Out Directly</h2>
                            <p className={styles.sectionDescription}>
                                We&apos;re here to help with destination submissions, postal
                                directory updates, or creator account support.
                            </p>
                        </div>

                        <div className={styles.contactDetails}>
                            <div className={styles.contactItem}>
                                <div className={styles.contactItemLeft}>
                                    <div className={styles.contactIcon}>
                                        <FiMapPin />
                                    </div>
                                    <div className={styles.contactItemBody}>
                                        <h3>Visit Us</h3>
                                        <p>
                                            {contactAddress}
                                            <br />
                                            {contactCity}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className={styles.contactItem}>
                                <div className={styles.contactItemLeft}>
                                    <div className={styles.contactIcon}>
                                        <FiPhone />
                                    </div>
                                    <div className={styles.contactItemBody}>
                                        <h3>Call Us</h3>
                                        <p>
                                            {contactPhone}
                                            <br />
                                            {businessHours}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    className={`${styles.copyActionBtn} ${
                                        copiedKey === 'phone' ? styles.copyActionSuccess : ''
                                    }`}
                                    onClick={() =>
                                        handleCopy('phone', contactPhone, 'Phone number')
                                    }
                                >
                                    {copiedKey === 'phone' ? <FiCheck size={12} /> : <FiCopy size={12} />}
                                    <span>{copiedKey === 'phone' ? 'Copied' : 'Copy'}</span>
                                </button>
                            </div>

                            <div className={styles.contactItem}>
                                <div className={styles.contactItemLeft}>
                                    <div className={styles.contactIcon}>
                                        <FiMail />
                                    </div>
                                    <div className={styles.contactItemBody}>
                                        <h3>Email Us</h3>
                                        <p>
                                            {supportEmail}
                                            <br />
                                            {contactEmail}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    className={`${styles.copyActionBtn} ${
                                        copiedKey === 'email' ? styles.copyActionSuccess : ''
                                    }`}
                                    onClick={() =>
                                        handleCopy('email', supportEmail, 'Support email')
                                    }
                                >
                                    {copiedKey === 'email' ? <FiCheck size={12} /> : <FiCopy size={12} />}
                                    <span>{copiedKey === 'email' ? 'Copied' : 'Copy'}</span>
                                </button>
                            </div>
                        </div>

                        <div className={styles.hoursBanner}>
                            <FiClock size={16} className={styles.hoursIcon} />
                            <p className={styles.hoursText}>
                                <strong>Fast Turnaround:</strong> Include the city/pincode or URL
                                slug in your message for faster listing and directory updates.
                            </p>
                        </div>
                    </div>

                    {/* Contact Form Card */}
                    <div className={styles.contactFormSection}>
                        <div className={styles.formHeader}>
                            <h2 className={styles.sectionTitle}>Send a Message</h2>
                            <p className={styles.formSubtext}>
                                Choose a quick topic below or write your subject manually.
                            </p>
                        </div>

                        <div className={styles.topicChipsWrap} role="group" aria-label="Inquiry topic">
                            {TOPICS.map((topic) => (
                                <button
                                    key={topic}
                                    type="button"
                                    onClick={() => handleTopicSelect(topic)}
                                    className={`${styles.topicChip} ${
                                        selectedTopic === topic ? styles.topicChipActive : ''
                                    }`}
                                >
                                    {topic}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleSubmit} className={styles.contactForm}>
                            <div className={styles.formRowTwo}>
                                <SimpleInput
                                    label="Name"
                                    name="name"
                                    type="text"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Your full name"
                                    required
                                    size="md"
                                />
                                <SimpleInput
                                    label="Email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    required
                                    size="md"
                                />
                            </div>

                            <SimpleInput
                                label="Subject"
                                name="subject"
                                type="text"
                                value={formData.subject}
                                onChange={handleChange}
                                placeholder="What is this regarding?"
                                required
                                size="md"
                            />

                            <SimpleTextarea
                                label="Message"
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                placeholder="Tell us more about your inquiry..."
                                rows={5}
                                required
                                size="md"
                            />

                            <div className={styles.submitRow}>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="md"
                                    icon={<FiSend size={15} />}
                                >
                                    Send Message
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Quick Support FAQs */}
                <section className={styles.faqSection}>
                    <div className={styles.faqHeader}>
                        <h2 className={styles.sectionTitle}>Quick Help &amp; FAQs</h2>
                        <span className={styles.formSubtext}>Common support questions</span>
                    </div>

                    <div className={styles.faqGrid}>
                        {SUPPORT_FAQS.map((item, idx) => {
                            const isOpen = openFaqIndex === idx;
                            return (
                                <div key={item.q} className={styles.faqItem}>
                                    <button
                                        type="button"
                                        className={styles.faqQuestionBtn}
                                        aria-expanded={isOpen}
                                        onClick={() =>
                                            setOpenFaqIndex((prev) => (prev === idx ? -1 : idx))
                                        }
                                    >
                                        <span>{item.q}</span>
                                        <FiChevronDown
                                            size={16}
                                            className={`${styles.faqChevron} ${
                                                isOpen ? styles.faqChevronOpen : ''
                                            }`}
                                        />
                                    </button>
                                    {isOpen && <p className={styles.faqAnswer}>{item.a}</p>}
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>
        </PageLayout>
    );
}
