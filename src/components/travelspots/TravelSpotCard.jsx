"use client";

/**
 * TravelSpotCard Component
 * Renders an interactive destination card with either a photo or a rich
 * textured editorial cover fallback, live views, entry fee, and location pills.
 */

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    FiArrowRight,
    FiClock,
    FiCompass,
    FiEye,
    FiMapPin,
} from "react-icons/fi";

import LazyImage from "@/components/common/LazyImage";
import { ROUTES } from "@/routes/routes.constants";
import { formatTime } from "@/utils/date.utils";
import styles from "@/styles/travelspots/PublicTravelSpotCard.module.css";

function getLocationLabel(travelSpot) {
    if (travelSpot.location) {
        const { village, district, state } = travelSpot.location;
        const parts = [village, district, state].filter(Boolean);
        return parts.join(", ") || "India";
    }
    return travelSpot.full_address || "India";
}

function getTimingLabel(travelSpot) {
    if (travelSpot.best_time_to_visit) {
        return travelSpot.best_time_to_visit;
    }
    if (travelSpot.opening_time && travelSpot.closing_time) {
        return `${formatTime(travelSpot.opening_time)} - ${formatTime(travelSpot.closing_time)}`;
    }
    return "Open for exploration";
}

function getCoverToneClass(id = 0) {
    const mod = Number(id) % 3;
    if (mod === 1) return styles.coverToneSecondary;
    if (mod === 2) return styles.coverToneWarm;
    return "";
}

export default function TravelSpotCard({ travelSpot, index = 0 }) {
    const router = useRouter();
    const hasPrimaryImage = Boolean(travelSpot.primary_image?.image);
    const imageAlt = travelSpot.primary_image?.caption || travelSpot.name;
    const locationLabel = getLocationLabel(travelSpot);
    const timingLabel = getTimingLabel(travelSpot);

    const handleCardClick = () => {
        router.push(ROUTES.PUBLIC.TRAVELSPOT.VIEW(travelSpot.slug));
    };

    const entryFeeNum =
        travelSpot.entry_fee !== null && travelSpot.entry_fee !== undefined
            ? Number(travelSpot.entry_fee)
            : null;
    const feeLabel =
        entryFeeNum === null
            ? null
            : entryFeeNum === 0
            ? "Free Entry"
            : `₹${entryFeeNum.toLocaleString("en-IN")}`;

    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: Math.min((index % 18) * 0.025, 0.24) }}
            style={{ height: "100%" }}
        >
            <div
                className={styles.card}
                onClick={handleCardClick}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleCardClick();
                    }
                }}
            >
                {/* Cover Media or Textured Editorial Cover */}
                <div
                    className={`${styles.cardMedia} ${
                        !hasPrimaryImage ? getCoverToneClass(travelSpot.id) : ""
                    }`}
                >
                    {hasPrimaryImage ? (
                        <>
                            <LazyImage
                                src={travelSpot.primary_image.image}
                                alt={imageAlt}
                                className={styles.cardImage}
                                wrapperClassName={styles.lazyImageWrapper}
                                fallbackSrc="/images/placeholders/travelspot.png"
                                rootMargin="120px"
                            />
                            <div className={styles.mediaScrim} />
                        </>
                    ) : (
                        <div className={styles.texturedArtwork}>
                            <span className={styles.artworkIconRing}>
                                <FiCompass />
                            </span>
                            <span className={styles.artworkRegionLabel}>
                                {travelSpot.category_details?.[0]?.name ||
                                    travelSpot.location?.state ||
                                    "Destination"}
                            </span>
                        </div>
                    )}

                    {/* Top-Left Fee & View Count Pills */}
                    <div className={styles.topLeftBadges}>
                        {feeLabel && (
                            <span
                                className={`${styles.feeBadge} ${
                                    entryFeeNum === 0 ? styles.feeBadgeFree : ""
                                }`}
                            >
                                {feeLabel}
                            </span>
                        )}
                        <span className={styles.viewsBadge}>
                            <FiEye size={11} />
                            {Number(travelSpot.view_count || 0).toLocaleString("en-IN")}
                        </span>
                    </div>

                    {/* Bottom Location Pill */}
                    <div className={styles.locationBadge}>
                        <FiMapPin className={styles.locationIcon} />
                        <span className={styles.locationText}>{locationLabel}</span>
                    </div>
                </div>

                {/* Card Body */}
                <div className={styles.cardContent}>
                    <h3 className={styles.cardTitle}>{travelSpot.name}</h3>

                    {travelSpot.category_details?.length > 0 && (
                        <div className={styles.categoriesContainer}>
                            {travelSpot.category_details.slice(0, 3).map((category) => (
                                <span key={category.id} className={styles.categoryPill}>
                                    {category.name}
                                </span>
                            ))}
                            {travelSpot.category_details.length > 3 && (
                                <span className={styles.categoryPillMore}>
                                    +{travelSpot.category_details.length - 3}
                                </span>
                            )}
                        </div>
                    )}

                    {travelSpot.short_description && (
                        <p className={styles.cardDescription}>{travelSpot.short_description}</p>
                    )}

                    <div className={styles.cardFooter}>
                        <span className={styles.metaTime} title={timingLabel}>
                            <FiClock size={12} className={styles.metaClockIcon} />
                            <span className={styles.metaTimeText}>{timingLabel}</span>
                        </span>
                        <span className={styles.exploreCta}>
                            Explore <FiArrowRight size={13} />
                        </span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
