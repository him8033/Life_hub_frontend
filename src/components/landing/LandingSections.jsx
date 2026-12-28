"use client";

/**
 * Business Landing Sections (03 - 14) matching the 15-section architecture
 * from the reference blueprint, wired to LifeHub live stats & shared UI controls.
 */

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
    FiArrowRight,
    FiAward,
    FiBriefcase,
    FiCheck,
    FiCompass,
    FiFileText,
    FiGlobe,
    FiLayers,
    FiMail,
    FiMap,
    FiMapPin,
    FiMessageCircle,
    FiPhone,
    FiPlus,
    FiShield,
    FiStar,
    FiTrendingUp,
    FiUser,
} from "react-icons/fi";

import Button from "@/components/common/buttons/Button";
import SimpleInput from "@/components/common/forms/SimpleInput";
import SimpleTextarea from "@/components/common/forms/SimpleTextarea";
import LazyImage from "@/components/common/LazyImage";
import { useSnackbar } from "@/context/SnackbarContext";
import { ROUTES } from "@/routes/routes.constants";
import { AnimatedCounter, SectionFrame } from "./LandingPrimitives";
import {
    FAQ_ITEMS,
    PLANS_DATA,
    PROCESS_STEPS,
    TEAM_MEMBERS,
    TESTIMONIALS,
    TRUSTED_CAPABILITIES,
    WHY_CHOOSE_ITEMS,
} from "./LandingData";
import styles from "@/styles/pages/Landing.module.css";

const TRUST_ICONS = {
    geo: FiMap,
    pin: FiMapPin,
    sec: FiShield,
    pdf: FiFileText,
    chart: FiTrendingUp,
    cloud: FiGlobe,
};

/* ── Section 03: Trusted By / Ecosystem Coverage ────────────────────────── */
export function TrustedSection() {
    return (
        <SectionFrame
            id="trusted"
            stepNum="03"
            tag="Instant Trust"
            titlePrefix="Trusted architecture built for"
            titleAccent="India"
            subtitle="Engineered across verified geographic hierarchy, fast media delivery, and strict RBAC authentication."
            microNote="Coverage · Verification · Speed"
        >
            <div className={styles.trustedGrid}>
                {TRUSTED_CAPABILITIES.map((item, idx) => {
                    const Icon = TRUST_ICONS[item.key] || FiShield;
                    return (
                        <motion.div
                            key={item.name}
                            className={styles.trustedCard}
                            initial={{ opacity: 0, y: 14 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.3, delay: idx * 0.05 }}
                        >
                            <span className={styles.trustedIcon}>
                                <Icon size={18} />
                            </span>
                            <div>
                                <div className={styles.trustedName}>{item.name}</div>
                                <div className={styles.trustedSub}>{item.sub}</div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </SectionFrame>
    );
}

/* ── Section 04: About Us ───────────────────────────────────────────────── */
export function AboutSection({ stats }) {
    const [activeFocus, setActiveFocus] = useState("mission");

    const copyMap = {
        mission:
            "LifeHub unifies curated Indian travel discovery, exact postal intelligence, and modular career identity builders into one reliable account.",
        vision:
            "Every explorer, job-seeker, and content curator gets structured data, fast tools, and transparent analytics without jumping across fragmented apps.",
    };

    return (
        <SectionFrame
            id="about"
            stepNum="04"
            tag="Who · Since When · Why"
            titlePrefix="About"
            titleAccent="us"
            subtitle="One integrated platform connecting places you explore with the career showcase you build."
            altBand
        >
            <div className={styles.aboutWindow}>
                <div className={styles.browserBar}>
                    <div className={styles.browserDots}>
                        <span className={styles.dotRed} />
                        <span className={styles.dotYellow} />
                        <span className={styles.dotGreen} />
                    </div>
                    <span className={styles.browserUrlPill}>lifehub.in/about</span>
                    <span style={{ width: 28 }} />
                </div>

                <div className={styles.aboutBody}>
                    <div className={styles.aboutBadgeCard}>
                        <div className={styles.aboutAvatarRing}>
                            <FiCompass />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: "1.1rem" }}>LifeHub Platform</div>
                            <div style={{ fontSize: "0.8rem", opacity: 0.9 }}>
                                {Number(stats?.total_spots || 1385).toLocaleString("en-IN")}+ Travel Spots · 6.7L+ Pincodes
                            </div>
                        </div>
                    </div>

                    <div className={styles.aboutContent}>
                        <span className={styles.sinceTag}>ALL-IN-ONE ECOSYSTEM</span>
                        <h3 className={styles.aboutTitle}>
                            Built to organize India&apos;s destinations &amp; your digital portfolio.
                        </h3>
                        <p className={styles.aboutCopy}>{copyMap[activeFocus]}</p>

                        <div className={styles.missionRow}>
                            <button
                                type="button"
                                onClick={() => setActiveFocus("mission")}
                                className={`${styles.missionPill} ${
                                    activeFocus === "mission" ? styles.missionPillActive : ""
                                }`}
                            >
                                <FiAward size={14} /> Mission
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveFocus("vision")}
                                className={`${styles.missionPill} ${
                                    activeFocus === "vision" ? styles.missionPillActive : ""
                                }`}
                            >
                                <FiTrendingUp size={14} /> Vision
                            </button>
                            <Link href={ROUTES.PUBLIC.ABOUT} className={styles.missionPill} style={{ textDecoration: "none" }}>
                                Full Story <FiArrowRight size={13} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </SectionFrame>
    );
}

/* ── Section 05: Services (One Card Per Module) ─────────────────────────── */
export function ServicesSection({ stats }) {
    const services = [
        {
            icon: FiCompass,
            title: "Travel Spot Discovery",
            desc: `Filter ${Number(stats?.total_spots || 1385).toLocaleString("en-IN")}+ destinations by state, category, opening timings, entry fees, and radius radar.`,
            href: ROUTES.PUBLIC.TRAVELSPOTS,
            cta: "Explore Spots",
        },
        {
            icon: FiMapPin,
            title: "India Pincode Directory",
            desc: `Drill down cleanly across ${Number(stats?.total_pincodes || 673526).toLocaleString("en-IN")} pincodes, districts, sub-districts, and villages.`,
            href: ROUTES.PUBLIC.LOCATIONFINDER,
            cta: "Find Locations",
        },
        {
            icon: FiFileText,
            title: "Resume PDF Builder",
            desc: "Compose versioned Profile Snapshots once and export tailored multi-section resumes in seconds.",
            href: ROUTES.DASHBOARD.PORTFOLIO.RESUME.LIST,
            cta: "Build Resume",
        },
        {
            icon: FiBriefcase,
            title: "Portfolio Studio",
            desc: "Launch theme-powered personal websites featuring project galleries, skills, and live visitor view analytics.",
            href: ROUTES.DASHBOARD.PORTFOLIO.PORTFOLIO.LIST,
            cta: "Launch Portfolio",
        },
    ];

    return (
        <SectionFrame
            id="services"
            stepNum="05"
            tag="What You Get"
            titlePrefix="Your"
            titleAccent="services"
            subtitle="Every core LifeHub capability cleanly organized — explore publicly or unlock studio tools with one account."
            microNote="One Card Per Module · Direct Access"
        >
            <div className={styles.servicesGrid}>
                {services.map((srv, idx) => {
                    const Icon = srv.icon;
                    return (
                        <motion.div
                            key={srv.title}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.35, delay: idx * 0.06 }}
                        >
                            <Link href={srv.href} className={styles.serviceCard}>
                                <span className={styles.serviceIconBox}>
                                    <Icon />
                                </span>
                                <h3 className={styles.serviceTitle}>{srv.title}</h3>
                                <p className={styles.serviceDesc}>{srv.desc}</p>
                                <span className={styles.serviceAction}>
                                    {srv.cta} <FiArrowRight size={13} />
                                </span>
                            </Link>
                        </motion.div>
                    );
                })}
            </div>
        </SectionFrame>
    );
}

/* ── Section 06: Why Choose Us (Be Specific, Not Generic) ───────────────── */
export function WhyChooseSection() {
    return (
        <SectionFrame
            id="why-us"
            stepNum="06"
            tag="Your Edge"
            titlePrefix="Why"
            titleAccent="choose us"
            subtitle="Concrete engineering guarantees instead of vague marketing claims."
            microNote="Be specific, not generic"
            altBand
        >
            <div className={styles.whyCard}>
                {WHY_CHOOSE_ITEMS.map((item, idx) => (
                    <motion.div
                        key={item.title}
                        className={styles.whyRow}
                        initial={{ opacity: 0, x: -12 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.3, delay: idx * 0.06 }}
                    >
                        <span className={styles.checkCircle}>
                            <FiCheck size={14} />
                        </span>
                        <div>
                            <h3 className={styles.whyTitle}>{item.title}</h3>
                            <p className={styles.whySub}>{item.sub}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </SectionFrame>
    );
}

/* ── Section 07: Show The Numbers (Proof, Not Promises) ─────────────────── */
export function NumbersSection({ stats }) {
    const metrics = [
        {
            icon: FiCompass,
            value: stats?.total_spots || 1385,
            suffix: "+",
            label: "Active Travel Spots",
            sub: "Verified destinations across India",
        },
        {
            icon: FiMapPin,
            value: stats?.total_pincodes || 673526,
            suffix: "",
            label: "Mapped Postal Pincodes",
            sub: `${stats?.total_districts || 782} Districts · ${stats?.total_states || 36} States & UTs`,
        },
        {
            icon: FiLayers,
            value: stats?.total_categories || 138,
            suffix: "+",
            label: "Spot Categories",
            sub: "Heritage, trekking, lakes & spiritual",
        },
        {
            icon: FiBriefcase,
            value: (stats?.total_portfolios || 0) + (stats?.total_resumes || 0) + (stats?.total_snapshots || 0),
            suffix: "+",
            label: "Career Assets Built",
            sub: "Snapshots, PDF resumes & portfolios",
        },
    ];

    return (
        <SectionFrame
            id="numbers"
            stepNum="07"
            tag="Proof"
            titlePrefix="Show the"
            titleAccent="numbers"
            subtitle="Live platform counts pulled directly from our PostgreSQL catalog."
            microNote="Numbers build belief"
        >
            <div className={styles.numbersGrid}>
                {metrics.map((m, idx) => {
                    const Icon = m.icon;
                    return (
                        <motion.div
                            key={m.label}
                            className={styles.numberCard}
                            initial={{ opacity: 0, scale: 0.96 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true, amount: 0.25 }}
                            transition={{ duration: 0.35, delay: idx * 0.06 }}
                        >
                            <span className={styles.numberIcon}>
                                <Icon />
                            </span>
                            <div className={styles.numberValue}>
                                <AnimatedCounter value={m.value} suffix={m.suffix} />
                            </div>
                            <div className={styles.numberLabel}>{m.label}</div>
                            <div className={styles.numberSub}>{m.sub}</div>
                        </motion.div>
                    );
                })}
            </div>
        </SectionFrame>
    );
}

/* ── Section 08: Our Process (1-2-3-4 Visual Flow) ──────────────────────── */
export function ProcessSection() {
    return (
        <SectionFrame
            id="process"
            stepNum="08"
            tag="How It Works"
            titlePrefix="Our"
            titleAccent="process"
            subtitle="Go from visitor to verified explorer & portfolio creator in four friction-free steps."
            microNote="Make it look easy"
            altBand
        >
            <div className={styles.processTrack}>
                {PROCESS_STEPS.map((step, idx) => (
                    <motion.div
                        key={step.step}
                        className={styles.processStep}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.35, delay: idx * 0.08 }}
                    >
                        <span className={styles.stepNumberBadge}>{step.step}</span>
                        <div className={styles.stepCard}>
                            <div>
                                <h3 className={styles.stepTitle}>{step.title}</h3>
                                <p className={styles.stepDesc}>{step.desc}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </SectionFrame>
    );
}

/* ── Section 09: Showcase & Live Results ────────────────────────────────── */
export function ShowcaseSection({ featuredSpots = [], popularCategories = [] }) {
    return (
        <SectionFrame
            id="showcase"
            stepNum="09"
            tag="Your Work & Catalog"
            titlePrefix="Featured"
            titleAccent="destinations"
            subtitle="Live highlights from our travel catalog showing real views, state tags & direct preview links."
            microNote="Show the result, not just photos"
        >
            {popularCategories.length > 0 && (
                <div className={styles.categoryPillsRow}>
                    {popularCategories.map((cat) => (
                        <Link
                            key={cat.spotcategory_id}
                            href={ROUTES.PUBLIC.TRAVELSPOTS}
                            className={styles.categoryChip}
                        >
                            <span>{cat.name}</span>
                            <span className={styles.categoryCount}>
                                {Number(cat.spot_count || 0).toLocaleString("en-IN")}
                            </span>
                        </Link>
                    ))}
                </div>
            )}

            <div className={styles.showcaseGrid}>
                {featuredSpots.map((spot, idx) => (
                    <motion.div
                        key={spot.travelspot_id || spot.slug}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.35, delay: idx * 0.06 }}
                    >
                        <Link href={ROUTES.PUBLIC.TRAVELSPOT.VIEW(spot.slug)} className={styles.spotCard}>
                            <div className={styles.spotMedia}>
                                {spot.primary_image?.image ? (
                                    <LazyImage
                                        src={spot.primary_image.image}
                                        alt={spot.name}
                                        fallbackSrc="/images/placeholders/travelspot.png"
                                        className={styles.spotImage}
                                    />
                                ) : (
                                    <div className={styles.spotArtwork}>
                                        <FiMapPin size={28} />
                                        <span>{spot.state || "India Landmark"}</span>
                                    </div>
                                )}
                                <span className={styles.resultBadge}>
                                    {Number(spot.view_count || 0).toLocaleString("en-IN")} live views
                                </span>
                            </div>

                            <div className={styles.spotBody}>
                                <span className={styles.spotLocation}>
                                    <FiMapPin size={12} />
                                    {[spot.district, spot.state].filter(Boolean).join(", ") || "India"}
                                </span>
                                <h3 className={styles.spotName}>{spot.name}</h3>
                                <p className={styles.spotDesc}>
                                    {spot.short_description || "Explore hours, fees & nearby landmarks on LifeHub."}
                                </p>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>
        </SectionFrame>
    );
}

/* ── Section 10: Meet The Team / Core Pillars ───────────────────────────── */
export function TeamSection() {
    return (
        <SectionFrame
            id="team"
            stepNum="10"
            tag="Real People"
            titlePrefix="Meet the"
            titleAccent="team"
            subtitle="The specialized tracks maintaining clean geo data, security infrastructure & creative templates."
            microNote="Dedicated domain teams = real trust"
            altBand
        >
            <div className={styles.teamGrid}>
                {TEAM_MEMBERS.map((member, idx) => (
                    <motion.div
                        key={member.name}
                        className={styles.teamCard}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.35, delay: idx * 0.07 }}
                    >
                        <div className={styles.teamAvatar}>{member.initials}</div>
                        <h3 className={styles.teamName}>{member.name}</h3>
                        <span className={styles.teamRole}>{member.role}</span>
                        <p className={styles.teamBio}>{member.bio}</p>
                    </motion.div>
                ))}
            </div>
        </SectionFrame>
    );
}

/* ── Section 11: Testimonials ───────────────────────────────────────────── */
export function TestimonialsSection() {
    return (
        <SectionFrame
            id="testimonials"
            stepNum="11"
            tag="Community Words"
            titlePrefix="Client"
            titleAccent="testimonials"
            subtitle="What travelers, developers, and job applicants highlight most about LifeHub."
            microNote="4.9 ★ · Verified Feedback"
        >
            <div className={styles.testimonialGrid}>
                {TESTIMONIALS.map((item, idx) => (
                    <motion.div
                        key={item.author}
                        className={styles.testimonialCard}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.35, delay: idx * 0.07 }}
                    >
                        <div className={styles.starsRow}>
                            <span style={{ display: "inline-flex", gap: 3 }}>
                                {[...Array(5)].map((_, sIdx) => (
                                    <FiStar key={sIdx} fill="currentColor" size={14} />
                                ))}
                            </span>
                            <span className={styles.ratingPill}>{item.rating} / 5.0</span>
                        </div>
                        <p className={styles.quoteText}>&ldquo;{item.quote}&rdquo;</p>
                        <div className={styles.authorRow}>
                            <span className={styles.authorBadge}>
                                {item.author
                                    .split(" ")
                                    .map((p) => p[0])
                                    .join("")}
                            </span>
                            <div>
                                <div className={styles.authorName}>{item.author}</div>
                                <div className={styles.authorCity}>{item.location}</div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </SectionFrame>
    );
}

/* ── Section 12: Plans & Access Tiers (3 Plans, Middle Highlights Popular) */
export function PlansSection() {
    return (
        <SectionFrame
            id="plans"
            stepNum="12"
            tag="Access Tiers"
            titlePrefix="Simple access"
            titleAccent="plans"
            subtitle="Start exploring immediately without signing in, or unlock full Resume & Portfolio studio tools free."
            microNote="3 plans · Middle tier recommended"
            altBand
        >
            <div className={styles.plansGrid}>
                {PLANS_DATA.map((plan) => (
                    <div
                        key={plan.tier}
                        className={`${styles.planCard} ${plan.popular ? styles.planCardPopular : ""}`}
                    >
                        {plan.popular && <span className={styles.popularRibbon}>Popular</span>}
                        <div>
                            <div className={styles.planTier}>{plan.tier}</div>
                            <div className={styles.planPrice}>{plan.price}</div>
                            <div className={styles.planPeriod}>{plan.period}</div>
                        </div>
                        <ul className={styles.planFeatures}>
                            {plan.features.map((feat) => (
                                <li key={feat} className={styles.planFeatureItem}>
                                    <FiCheck className={styles.planCheckIcon} size={15} />
                                    <span>{feat}</span>
                                </li>
                            ))}
                        </ul>
                        <Link href={plan.href} style={{ textDecoration: "none" }}>
                            <Button
                                variant={plan.popular ? "primary" : "outline"}
                                size="md"
                                fullWidth
                                icon={<FiArrowRight />}
                                iconPosition="right"
                            >
                                {plan.ctaLabel}
                            </Button>
                        </Link>
                    </div>
                ))}
            </div>
        </SectionFrame>
    );
}

/* ── Section 13: Interactive FAQ Accordion ──────────────────────────────── */
export function FaqSection() {
    const [openIndex, setOpenIndex] = useState(0);

    return (
        <SectionFrame
            id="faq"
            stepNum="13"
            tag="Clear Doubts"
            titlePrefix="Frequently asked"
            titleAccent="questions"
            subtitle="Quick factual answers about TravelHub data, Pincode Finder coverage & Career Studio."
            microNote="Answer doubts before they ask"
        >
            <div className={styles.faqList}>
                {FAQ_ITEMS.map((item, idx) => {
                    const isOpen = openIndex === idx;
                    return (
                        <div
                            key={item.q}
                            className={`${styles.faqItem} ${isOpen ? styles.faqItemOpen : ""}`}
                        >
                            <button
                                type="button"
                                className={styles.faqTrigger}
                                aria-expanded={isOpen}
                                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                            >
                                <span>{item.q}</span>
                                <span
                                    className={`${styles.faqToggleIcon} ${
                                        isOpen ? styles.faqToggleOpen : ""
                                    }`}
                                >
                                    <FiPlus size={15} />
                                </span>
                            </button>
                            <AnimatePresence initial={false}>
                                {isOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.22 }}
                                        style={{ overflow: "hidden" }}
                                    >
                                        <div className={styles.faqAnswer}>{item.a}</div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </SectionFrame>
    );
}

/* ── Section 14: Contact / Quick Quote + Call + WhatsApp + HQ Location ──── */
export function ContactSection() {
    const { showSnackbar } = useSnackbar();
    const [form, setForm] = useState({ name: "", phone: "", need: "" });
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const nextErrors = {};
        if (!form.name.trim() || form.name.trim().length < 2) {
            nextErrors.name = "Please enter your full name.";
        }
        if (form.phone.trim() && !/^[6-9]\d{9}$/.test(form.phone.trim())) {
            nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
        }
        if (!form.need.trim() || form.need.trim().length < 5) {
            nextErrors.need = "Briefly describe what you need help with.";
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            showSnackbar("Please fix the highlighted fields.", "warning");
            return;
        }

        showSnackbar("Thank you! Your inquiry has been noted — we will reach out shortly.", "success");
        setForm({ name: "", phone: "", need: "" });
        setErrors({});
    };

    return (
        <SectionFrame
            id="contact"
            stepNum="14"
            tag="Most Important"
            titlePrefix="Get in"
            titleAccent="touch"
            subtitle="Send a quick inquiry, call directly, message on WhatsApp, or explore our Delhi hub details."
            microNote="Form · Call · WhatsApp · Location"
            altBand
        >
            <div className={styles.contactGrid}>
                <form className={styles.contactCard} onSubmit={handleSubmit} noValidate>
                    <div style={{ fontWeight: 800, fontSize: "1.15rem" }}>Request a quick callback</div>
                    <SimpleInput
                        name="name"
                        label="Full Name"
                        placeholder="e.g. Rakesh Das"
                        icon={<FiUser size={14} />}
                        required
                        value={form.name}
                        onChange={handleChange}
                        error={errors.name}
                    />
                    <SimpleInput
                        name="phone"
                        label="Mobile Number (India 10-digit)"
                        placeholder="e.g. 9876543210"
                        maxLength={10}
                        icon={<FiPhone size={14} />}
                        value={form.phone}
                        onChange={handleChange}
                        error={errors.phone}
                    />
                    <SimpleTextarea
                        name="need"
                        label="How can LifeHub help?"
                        placeholder="Travel listings, team setup, resume templates, or enterprise inquiry..."
                        rows={3}
                        required
                        value={form.need}
                        onChange={handleChange}
                        error={errors.need}
                    />
                    <Button type="submit" variant="primary" size="md" fullWidth icon={<FiMail />}>
                        Send Inquiry
                    </Button>
                </form>

                <div className={styles.contactSideCol}>
                    <a href="tel:+919876543210" className={`${styles.directActionBtn} ${styles.callAction}`}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                            <FiPhone /> Call Now (+91 98765 43210)
                        </span>
                        <FiArrowRight />
                    </a>

                    <a
                        href="https://wa.me/919876543210"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${styles.directActionBtn} ${styles.whatsappAction}`}
                    >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                            <FiMessageCircle /> WhatsApp Support
                        </span>
                        <FiArrowRight />
                    </a>

                    <div className={styles.mapCard}>
                        <div className={styles.mapPinPulse}>
                            <FiMapPin />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: "1rem" }}>
                                New Delhi HQ · 110001
                            </div>
                            <div style={{ fontSize: "0.85rem", color: "var(--muted-foreground)", marginTop: 4 }}>
                                123 Travel Street, Connaught Place, New Delhi, India
                            </div>
                        </div>
                        <Link href={ROUTES.PUBLIC.LOCATIONFINDER} className={styles.mockupFooterLink}>
                            Verify Pincode 110001 in Locator <FiArrowRight size={13} />
                        </Link>
                    </div>
                </div>
            </div>
        </SectionFrame>
    );
}
