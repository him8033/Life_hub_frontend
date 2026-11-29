'use client';

/**
 * Contact Us (`/contact`)
 * Uses the unified PageLayout scenic banner alongside shared form controls
 * (SimpleInput, SimpleTextarea, Button) and centralized Snackbar feedback.
 */

import { useState } from 'react';
import { FiMail, FiMapPin, FiPhone, FiSend } from 'react-icons/fi';

import PageLayout from '@/components/layout/PageLayout';
import SimpleInput from '@/components/common/forms/SimpleInput';
import SimpleTextarea from '@/components/common/forms/SimpleTextarea';
import Button from '@/components/common/buttons/Button';
import { useSnackbar } from '@/context/SnackbarContext';
import styles from '@/styles/pages/Contact.module.css';

export default function ContactPage() {
    const { showSuccess, showError } = useSnackbar();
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
            heroTitle="Get in Touch With the LifeHub Team"
            heroDescription="Have feedback on a destination listing, data correction, partnership inquiry, or technical question? Send us a message and our team will respond promptly."
            heroImage="/images/banners/contact-banner.jpg"
            heroImageAlt="Warm sunlit stone courtyard doorway overlooking pine-covered Indian hills at dusk"
            heroStats={[
                { value: 'New Delhi', label: 'India HQ' },
                { value: 'Mon–Fri', label: '9am–6pm' },
                { value: '< 24h', label: 'Response' },
            ]}
        >
            <div className={styles.contactGrid}>
                {/* Contact Info */}
                <div className={styles.contactInfoSection}>
                    <div className={styles.infoIntro}>
                        <h2 className={styles.sectionTitle}>Reach Out Directly</h2>
                        <p className={styles.sectionDescription}>
                            We&apos;re here to help with destination submissions, postal directory
                            questions, or account support.
                        </p>
                    </div>

                    <div className={styles.contactDetails}>
                        <div className={styles.contactItem}>
                            <div className={styles.contactIcon}>
                                <FiMapPin />
                            </div>
                            <div className={styles.contactItemBody}>
                                <h3>Visit Us</h3>
                                <p>
                                    123 Travel Street, Connaught Place
                                    <br />
                                    New Delhi, India 110001
                                </p>
                            </div>
                        </div>

                        <div className={styles.contactItem}>
                            <div className={styles.contactIcon}>
                                <FiPhone />
                            </div>
                            <div className={styles.contactItemBody}>
                                <h3>Call Us</h3>
                                <p>
                                    +91 98765 43210
                                    <br />
                                    Mon–Fri, 9:00 AM – 6:00 PM IST
                                </p>
                            </div>
                        </div>

                        <div className={styles.contactItem}>
                            <div className={styles.contactIcon}>
                                <FiMail />
                            </div>
                            <div className={styles.contactItemBody}>
                                <h3>Email Us</h3>
                                <p>
                                    support@lifehub.com
                                    <br />
                                    info@lifehub.com
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contact Form */}
                <div className={styles.contactFormSection}>
                    <div className={styles.formHeader}>
                        <h2 className={styles.sectionTitle}>Send a Message</h2>
                        <p className={styles.formSubtext}>
                            Fields marked with * are required.
                        </p>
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
                            <Button type="submit" variant="primary" size="md" icon={<FiSend size={15} />}>
                                Send Message
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </PageLayout>
    );
}
