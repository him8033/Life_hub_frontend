"use client";

/**
 * Root Home Page (`/`)
 * Follows the 15-section business blueprint with live LifeHub data,
 * architectural texture surfaces, scroll-triggered framer-motion reveals,
 * and a 01..15 progress navigator dock.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FiArrowRight, FiCheckCircle, FiCompass } from "react-icons/fi";

import Button from "@/components/common/buttons/Button";
import { ROUTES } from "@/routes/routes.constants";
import { tokenService } from "@/services/auth/token.service";
import { useGetPublicHomeSummaryQuery } from "@/services/api/publicApi";
import {
    DEFAULT_PUBLIC_SUMMARY,
    SECTION_STEPS,
} from "@/components/landing/LandingData";
import {
    HeroInteractiveMockup,
    SectionProgressDock,
} from "@/components/landing/LandingPrimitives";
import {
    AboutSection,
    ContactSection,
    FaqSection,
    NumbersSection,
    PlansSection,
    ProcessSection,
    ServicesSection,
    ShowcaseSection,
    TeamSection,
    TestimonialsSection,
    TrustedSection,
    WhyChooseSection,
} from "@/components/landing/LandingSections";
import styles from "@/styles/pages/Landing.module.css";

export default function LandingPage() {
    const router = useRouter();
    const [activeStep, setActiveStep] = useState("02");
    const { data: summaryResponse } = useGetPublicHomeSummaryQuery();

    const summary = summaryResponse?.data || DEFAULT_PUBLIC_SUMMARY;
    const stats = summary.stats || DEFAULT_PUBLIC_SUMMARY.stats;
    const featuredSpots =
        summary.featured_spots?.length > 0
            ? summary.featured_spots
            : DEFAULT_PUBLIC_SUMMARY.featured_spots;
    const popularCategories =
        summary.popular_categories?.length > 0
            ? summary.popular_categories
            : DEFAULT_PUBLIC_SUMMARY.popular_categories;

    // Highlight active section pill cleanly while scrolling
    useEffect(() => {
        const nodes = Array.from(document.querySelectorAll("[data-landing-section]"));
        if (nodes.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible.length > 0) {
                    const num = visible[0].target.getAttribute("data-landing-section");
                    if (num) setActiveStep(num);
                }
            },
            { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.35] }
        );

        nodes.forEach((node) => observer.observe(node));
        return () => observer.disconnect();
    }, []);

    const handleGetStarted = () => {
        const tokenData = tokenService.get();
        if (tokenData?.access && tokenData?.user) {
            router.push(ROUTES.DASHBOARD.HOME);
        } else {
            router.push(ROUTES.AUTH.REGISTER);
        }
    };

    const handleExploreSpots = () => {
        router.push(ROUTES.PUBLIC.TRAVELSPOTS);
    };

    return (
        <div className={styles.landingRoot} id="top">
            {/* Ambient subtle animated background texture & gradient mesh */}
            <div className={styles.ambientGlow} aria-hidden="true">
                <div className={styles.glowOrbOne} />
                <div className={styles.glowOrbTwo} />
                <div className={styles.glowOrbThree} />
            </div>

            <div className={styles.pageContent}>
                {/* ── Section 02: The Hero (First Impression in 5 Seconds) ── */}
                <section id="hero" data-landing-section="02" className={styles.heroSection}>
                    <div className={styles.heroGrid}>
                        <motion.div
                            className={styles.heroCopy}
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45 }}
                        >
                            <span className={styles.heroBadgeRow}>
                                <span className={styles.pulseDot} />
                                All-in-One India Platform · Travel · Geo · Career
                            </span>

                            <h1 className={styles.heroTitle}>
                                Explore India, showcase your{" "}
                                <span className={styles.italicAccent}>craft.</span>
                            </h1>

                            <p className={styles.heroDescription}>
                                Discover {Number(stats.total_spots || 1385).toLocaleString("en-IN")}+ curated travel
                                destinations, search {Number(stats.total_pincodes || 673526).toLocaleString("en-IN")}{" "}
                                verified pincodes, and build PDF resumes &amp; live portfolios in one unified hub.
                            </p>

                            <div className={styles.heroCtaRow}>
                                <Button
                                    variant="primary"
                                    size="lg"
                                    onClick={handleGetStarted}
                                    icon={<FiArrowRight />}
                                    iconPosition="right"
                                >
                                    Get Started Free
                                </Button>
                                <Button
                                    variant="outline"
                                    size="lg"
                                    onClick={handleExploreSpots}
                                    icon={<FiCompass />}
                                >
                                    Explore Travel Spots
                                </Button>
                            </div>

                            <div className={styles.heroProofRow}>
                                <span className={styles.heroProofItem}>
                                    <FiCheckCircle className={styles.heroProofIcon} size={15} />
                                    {stats.total_states || 36} States &amp; UTs Indexed
                                </span>
                                <span className={styles.heroProofItem}>
                                    <FiCheckCircle className={styles.heroProofIcon} size={15} />
                                    Free Resume PDFs &amp; Portfolios
                                </span>
                                <span className={styles.heroProofItem}>
                                    <FiCheckCircle className={styles.heroProofIcon} size={15} />
                                    Session-Protected Security
                                </span>
                            </div>
                        </motion.div>

                        <HeroInteractiveMockup stats={stats} />
                    </div>
                </section>

                {/* ── Sections 03 – 14 ── */}
                <TrustedSection />
                <AboutSection stats={stats} />
                <ServicesSection stats={stats} />
                <WhyChooseSection />
                <NumbersSection stats={stats} />
                <ProcessSection />
                <ShowcaseSection
                    featuredSpots={featuredSpots}
                    popularCategories={popularCategories}
                />
                <TeamSection />
                <TestimonialsSection />
                <PlansSection />
                <FaqSection />
                <ContactSection />
            </div>

            {/* Interactive 01..15 Section Progress Navigator */}
            <SectionProgressDock steps={SECTION_STEPS} activeStep={activeStep} />
        </div>
    );
}
