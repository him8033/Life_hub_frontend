"use client";

import { FiClock, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

/**
 * Faithful mini live preview mirroring the public `/contact` banner and direct info cards.
 */
export default function ContactUsLivePreview({
    siteName = "LifeHub",
    supportEmail = "",
    contactEmail = "",
    contactPhone = "",
    contactAddress = "",
    contactCity = "",
    businessHours = "",
    responseSla = "< 24h",
}) {
    const cityChip = (contactCity || "New Delhi").split(",")[0].trim() || "New Delhi";

    return (
        <div className={settingsStyles.panelCard}>
            <div className={settingsStyles.panelHeader}>
                <div>
                    <h3 className={settingsStyles.panelTitle}>
                        <FiPhone /> Live Contact Page Preview
                    </h3>
                    <p className={settingsStyles.sectionHint}>
                        Mirrors the hero banner and direct support cards on the public /contact page.
                    </p>
                </div>
            </div>

            <div className={settingsStyles.previewSandboxFrame}>
                <div className={settingsStyles.contactPreviewHero}>
                    <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, opacity: 0.9 }}>
                        Support &amp; Partnerships
                    </span>
                    <h4 style={{ margin: 0, fontSize: "var(--text-lg)", fontWeight: 700 }}>
                        Get in Touch With the {siteName || "LifeHub"} Team
                    </h4>
                    <div className={settingsStyles.contactPreviewStats}>
                        <div className={settingsStyles.contactPreviewStatChip}>
                            <strong>{cityChip}</strong>
                            <span>India HQ</span>
                        </div>
                        <div className={settingsStyles.contactPreviewStatChip}>
                            <strong>{businessHours ? businessHours.split(":")[0] : "Mon–Fri"}</strong>
                            <span>Hours</span>
                        </div>
                        <div className={settingsStyles.contactPreviewStatChip}>
                            <strong>{responseSla || "< 24h"}</strong>
                            <span>Response</span>
                        </div>
                    </div>
                </div>

                <div className={settingsStyles.contactPreviewCards}>
                    <div className={settingsStyles.contactPreviewCard}>
                        <div className={settingsStyles.contactPreviewIcon}>
                            <FiMapPin size={16} />
                        </div>
                        <div>
                            <h5 className={settingsStyles.contactPreviewTitle}>Visit Us</h5>
                            <p className={settingsStyles.contactPreviewLines}>
                                {contactAddress || "123 Travel Street, Connaught Place"}
                                <br />
                                {contactCity || "New Delhi - 110001, India"}
                            </p>
                        </div>
                    </div>

                    <div className={settingsStyles.contactPreviewCard}>
                        <div className={settingsStyles.contactPreviewIcon}>
                            <FiPhone size={16} />
                        </div>
                        <div>
                            <h5 className={settingsStyles.contactPreviewTitle}>Call Us</h5>
                            <p className={settingsStyles.contactPreviewLines}>
                                {contactPhone || "+91 98765 43210"}
                                <br />
                                {businessHours || "Mon - Fri: 9:00 AM - 6:00 PM IST"}
                            </p>
                        </div>
                    </div>

                    <div className={settingsStyles.contactPreviewCard}>
                        <div className={settingsStyles.contactPreviewIcon}>
                            <FiMail size={16} />
                        </div>
                        <div>
                            <h5 className={settingsStyles.contactPreviewTitle}>Email Us</h5>
                            <p className={settingsStyles.contactPreviewLines}>
                                {supportEmail || "support@lifehub.com"}
                                <br />
                                {contactEmail || "info@lifehub.com"}
                            </p>
                        </div>
                    </div>

                    <div className={settingsStyles.statusCallout}>
                        <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-2)" }}>
                            <FiClock size={14} />
                            <strong>Support SLA:</strong> {responseSla || "< 24h"} ({businessHours || "Mon - Fri: 9:00 AM - 6:00 PM IST"})
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
