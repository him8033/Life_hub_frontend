"use client";

/**
 * Reusable interactive & animated primitives for the 15-section LifeHub Landing Page.
 * Uses framer-motion for scroll reveals and smooth tab transitions.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
    FiMapPin,
    FiBriefcase,
    FiCompass,
    FiArrowRight,
} from "react-icons/fi";
import { ROUTES } from "@/routes/routes.constants";
import styles from "@/styles/pages/Landing.module.css";

/**
 * Animated numerical counter that counts smoothly when scrolled into view.
 */
export function AnimatedCounter({ value = 0, suffix = "" }) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.4 });
    const [displayVal, setDisplayVal] = useState(value);

    useEffect(() => {
        if (!isInView) return;
        const target = Number(value) || 0;
        if (target <= 0) {
            setDisplayVal(0);
            return;
        }

        let rafId = null;
        const duration = 900;
        const start = performance.now();

        const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayVal(Math.round(target * eased));
            if (progress < 1) {
                rafId = requestAnimationFrame(step);
            }
        };

        rafId = requestAnimationFrame(step);
        return () => {
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [isInView, value]);

    return (
        <span ref={ref}>
            {Number(displayVal).toLocaleString("en-IN")}
            {suffix}
        </span>
    );
}

/**
 * Consistent wrapper for each numbered business landing section with
 * badge pills, plain + italic-serif split heading, and scroll reveal.
 */
export function SectionFrame({
    id,
    stepNum,
    tag,
    titlePrefix,
    titleAccent,
    subtitle,
    microNote,
    altBand = false,
    children,
}) {
    return (
        <section
            id={id}
            data-landing-section={stepNum}
            className={`${styles.sectionBlock} ${altBand ? styles.sectionAltBand : ""}`}
        >
            <div className={styles.container}>
                <motion.div
                    className={styles.sectionHeader}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                >
                    <div className={styles.sectionTopRow}>
                        <span className={styles.sectionIndexPill}>Section {stepNum} / 15</span>
                        {tag && <span className={styles.sectionTagPill}>{tag}</span>}
                    </div>
                    <h2 className={styles.sectionHeading}>
                        {titlePrefix}{" "}
                        {titleAccent && (
                            <span className={styles.italicAccent}>{titleAccent}</span>
                        )}
                    </h2>
                    {subtitle && <p className={styles.sectionSubtext}>{subtitle}</p>}
                </motion.div>

                {children}

                {microNote && (
                    <div style={{ display: "flex", justifyContent: "center" }}>
                        <span className={styles.microNote}>{microNote}</span>
                    </div>
                )}
            </div>
        </section>
    );
}

/**
 * Interactive browser preview card featured in Section 02 (The Hero).
 * Allows visitors to switch live between TravelHub, Portfolio Studio, and Pincode Radar.
 */
export function HeroInteractiveMockup({ stats }) {
    const [activeTab, setActiveTab] = useState("travel");

    const tabs = [
        {
            key: "travel",
            label: "TravelHub",
            icon: FiCompass,
            url: "lifehub.in/travelspots",
            tag: "Curated Discovery",
            headline: "Explore India's Heritage & Nature",
            desc: "Browse active spots with opening hours, entry fees, verified coordinates, and nearby distance filtering.",
            metrics: [
                { val: Number(stats?.total_spots || 1385).toLocaleString("en-IN"), lbl: "Active Spots" },
                { val: Number(stats?.total_categories || 138).toLocaleString("en-IN"), lbl: "Categories" },
                { val: Number(stats?.total_states || 36), lbl: "States & UTs" },
            ],
            href: ROUTES.PUBLIC.TRAVELSPOTS,
            cta: "Browse Destinations",
        },
        {
            key: "portfolio",
            label: "Career Studio",
            icon: FiBriefcase,
            url: "lifehub.in/portfolio",
            tag: "Resume & Portfolio",
            headline: "Snapshots to Live Portfolios",
            desc: "Maintain structured career snapshots once, then generate ATS PDFs and track portfolio views live.",
            metrics: [
                { val: "1-Click", lbl: "PDF Export" },
                { val: "Live", lbl: "View Analytics" },
                { val: "Custom", lbl: "Theme Sections" },
            ],
            href: ROUTES.DASHBOARD.PORTFOLIO.PORTFOLIO.LIST,
            cta: "Open Career Studio",
        },
        {
            key: "geo",
            label: "Pincode Radar",
            icon: FiMapPin,
            url: "lifehub.in/locations",
            tag: "5-Level Geo Index",
            headline: "Exact Postal & District Lookup",
            desc: "Search across 6.73 Lakh+ verified pincodes mapped cleanly across states, districts, sub-districts, and villages.",
            metrics: [
                { val: "6.73L+", lbl: "Pincodes" },
                { val: Number(stats?.total_districts || 782), lbl: "Districts" },
                { val: "5-Tier", lbl: "Hierarchy" },
            ],
            href: ROUTES.PUBLIC.LOCATIONFINDER,
            cta: "Open Pincode Finder",
        },
    ];

    const current = tabs.find((t) => t.key === activeTab) || tabs[0];

    return (
        <motion.div
            className={styles.browserFrame}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
        >
            <div className={styles.browserBar}>
                <div className={styles.browserDots}>
                    <span className={styles.dotRed} />
                    <span className={styles.dotYellow} />
                    <span className={styles.dotGreen} />
                </div>
                <span className={styles.browserUrlPill}>{current.url}</span>
                <span style={{ width: 28 }} />
            </div>

            <div className={styles.browserTabGroup} role="tablist" aria-label="LifeHub platform previews">
                {tabs.map((tab) => {
                    const TabIcon = tab.icon;
                    const isActive = tab.key === activeTab;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveTab(tab.key)}
                            className={`${styles.browserTab} ${isActive ? styles.browserTabActive : ""}`}
                        >
                            <TabIcon size={13} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={current.key}
                    className={styles.browserBody}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                >
                    <div className={styles.mockupCardHeader}>
                        <div>
                            <span className={styles.mockupTag}>{current.tag}</span>
                            <h3 className={styles.mockupHeadline}>{current.headline}</h3>
                        </div>
                    </div>
                    <p className={styles.mockupDesc}>{current.desc}</p>

                    <div className={styles.mockupMetricsGrid}>
                        {current.metrics.map((m) => (
                            <div key={m.lbl} className={styles.mockupMetricBox}>
                                <span className={styles.mockupMetricValue}>{m.val}</span>
                                <span className={styles.mockupMetricLabel}>{m.lbl}</span>
                            </div>
                        ))}
                    </div>

                    <div className={styles.mockupFooterRow}>
                        <span>Real-time Django + Next.js Platform</span>
                        <Link href={current.href} className={styles.mockupFooterLink}>
                            {current.cta} <FiArrowRight size={13} />
                        </Link>
                    </div>
                </motion.div>
            </AnimatePresence>
        </motion.div>
    );
}

/**
 * Floating 01..15 blueprint pill dock echoing the reference video's footer indicator.
 */
export function SectionProgressDock({ steps, activeStep }) {
    const handleJump = (step) => {
        if (step.id === "top") {
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
        if (step.id === "footer") {
            const footerEl = document.querySelector("footer");
            if (footerEl) {
                footerEl.scrollIntoView({ behavior: "smooth" });
            }
            return;
        }
        const el = document.getElementById(step.id);
        if (el) {
            el.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <nav className={styles.progressDockWrap} aria-label="Page section progress">
            <div className={styles.progressDock}>
                {steps.map((step) => {
                    const isActive = activeStep === step.num;
                    return (
                        <button
                            key={step.num}
                            type="button"
                            title={`${step.num} · ${step.label}`}
                            aria-label={`Jump to ${step.label}`}
                            onClick={() => handleJump(step)}
                            className={`${styles.dockBtn} ${isActive ? styles.dockBtnActive : ""}`}
                        >
                            {step.num}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}
