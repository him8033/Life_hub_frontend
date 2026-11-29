"use client";

/**
 * Public Travel Spots Listing Page (`/travelspots`)
 * Full-width edge-to-edge layout featuring a scenic travel banner section
 * (banner title, description, and panoramic photography), compact responsive
 * search/filter toolbar, scrollable category highlight rail, page size of 18,
 * and automatic 60%-scroll prefetching.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    FiChevronLeft,
    FiChevronRight,
    FiCompass,
    FiFilter,
    FiLoader,
    FiMapPin,
    FiSearch,
    FiX,
} from "react-icons/fi";

import PageLayout from "@/components/layout/PageLayout";
import TravelSpotCard from "@/components/travelspots/TravelSpotCard";
import ErrorState from "@/components/common/ErrorState";
import SimpleSelect from "@/components/common/forms/SimpleSelect";
import SimpleInput from "@/components/common/forms/SimpleInput";
import Button from "@/components/common/buttons/Button";
import FilterModal from "@/components/common/FilterModal";
import { useLazyGetPublicTravelSpotsQuery } from "@/services/api/travelspotApi";
import { useGetPublicSpotCategoriesQuery } from "@/services/api/spotcategoryApi";
import {
    useGetDistrictsByStateQuery,
    useGetStatesByCountryQuery,
    useGetSubDistrictsByDistrictQuery,
    useGetVillagesBySubDistrictQuery,
} from "@/services/api/locationsApi";
import { extractErrorMessage } from "@/utils/errorHandler";
import styles from "@/styles/pages/PublicTravelSpots.module.css";

const ShimmerCard = () => (
    <div className={styles.shimmerCard}>
        <div className={styles.shimmerImage} />
        <div className={styles.shimmerContent}>
            <div className={styles.shimmerTitle} />
            <div className={styles.shimmerText} />
            <div className={styles.shimmerText} />
            <div className={styles.shimmerButton} />
        </div>
    </div>
);

function useResponsiveShimmerCount() {
    const [counts, setCounts] = useState({ initial: 6, more: 3 });

    useEffect(() => {
        const update = () => {
            const w = window.innerWidth;
            const cols = w < 620 ? 1 : w < 980 ? 2 : w < 1520 ? 3 : 4;
            setCounts({ initial: cols * 2, more: cols });
        };
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, []);

    return counts;
}

function extractCursor(nextUrl) {
    if (!nextUrl) return null;
    try {
        return new URL(nextUrl).searchParams.get("cursor");
    } catch {
        return null;
    }
}

export default function PublicTravelSpotsPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [sortBy, setSortBy] = useState("");
    const [filters, setFilters] = useState({
        state: "",
        district: "",
        sub_district: "",
        village: "",
        category: "",
        min_views: "",
    });
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    // Atomic feed state combining items + latest page slice bounds for 60% scroll trigger
    const [spotFeed, setSpotFeed] = useState({
        items: [],
        batchStart: 0,
        batchCount: 0,
    });
    const [totalCount, setTotalCount] = useState(0);
    const [nextCursor, setNextCursor] = useState(null);
    const [hasMore, setHasMore] = useState(false);
    const [hasFetchedOnce, setHasFetchedOnce] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    // Category rail scroll controls
    const catRailRef = useRef(null);
    const [catScrollState, setCatScrollState] = useState({
        canLeft: false,
        canRight: false,
    });

    const hasMountedRef = useRef(false);
    const triggerCardRef = useRef(null);
    const triggeredCursorRef = useRef(null);

    const { initial: shimmerCount, more: loadMoreShimmerCount } = useResponsiveShimmerCount();

    const [getTravelSpots, { error, isLoading, isFetching }] = useLazyGetPublicTravelSpotsQuery();
    const { data: catRes, isLoading: isLoadingCategories } = useGetPublicSpotCategoriesQuery();
    const { data: statesData, isLoading: isStateLoading } = useGetStatesByCountryQuery(1);
    const { data: districtsData, isLoading: isDistrictLoading } = useGetDistrictsByStateQuery(
        filters.state,
        { skip: !filters.state }
    );
    const { data: subDistrictsData, isLoading: isSubDistrictLoading } =
        useGetSubDistrictsByDistrictQuery(filters.district, { skip: !filters.district });
    const { data: villagesData, isLoading: isVillageLoading } = useGetVillagesBySubDistrictQuery(
        { sub_district_id: filters.sub_district, limit: 1000 },
        { skip: !filters.sub_district }
    );

    const categories = useMemo(
        () =>
            (catRes?.data || [])
                .map((c) => ({
                    id: String(c.id),
                    name: c.name,
                    count: c.total_spots || 0,
                }))
                .sort((a, b) => b.count - a.count),
        [catRes]
    );

    const states = useMemo(() => statesData?.data || [], [statesData]);
    const districts = useMemo(() => districtsData?.data || [], [districtsData]);
    const subDistricts = useMemo(() => subDistrictsData?.data || [], [subDistrictsData]);
    const villages = useMemo(() => villagesData?.data?.results || [], [villagesData]);

    const categoryOptions = useMemo(
        () => categories.map((cat) => ({ value: cat.id, label: cat.name })),
        [categories]
    );
    const stateOptions = useMemo(
        () => states.map((s) => ({ value: String(s.id), label: s.name })),
        [states]
    );
    const districtOptions = useMemo(
        () => districts.map((d) => ({ value: String(d.id), label: d.name })),
        [districts]
    );
    const subDistrictOptions = useMemo(
        () => subDistricts.map((sd) => ({ value: String(sd.id), label: sd.name })),
        [subDistricts]
    );
    const villageOptions = useMemo(
        () => villages.map((v) => ({ value: String(v.id), label: v.name })),
        [villages]
    );

    const minViewsOptions = [
        { value: "", label: "Any Popularity" },
        { value: "100", label: "100+ Views" },
        { value: "500", label: "500+ Views" },
        { value: "1000", label: "1,000+ Views" },
        { value: "5000", label: "5,000+ Views" },
    ];

    const sortOptions = [
        { value: "most_visited", label: "Most Visited" },
        { value: "newest", label: "Newest First" },
        { value: "oldest", label: "Oldest First" },
        { value: "name", label: "Name (A–Z)" },
        { value: "desc_name", label: "Name (Z–A)" },
    ];

    // Debounce search text cleanly
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm.trim());
        }, 450);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Sync category rail horizontal overflow state
    const updateCatScrollButtons = useCallback(() => {
        const el = catRailRef.current;
        if (!el) return;
        const canLeft = el.scrollLeft > 4;
        const canRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
        setCatScrollState((prev) =>
            prev.canLeft === canLeft && prev.canRight === canRight ? prev : { canLeft, canRight }
        );
    }, []);

    useEffect(() => {
        const rafId = window.requestAnimationFrame(updateCatScrollButtons);
        window.addEventListener("resize", updateCatScrollButtons);
        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener("resize", updateCatScrollButtons);
        };
    }, [categories.length, updateCatScrollButtons]);

    const scrollCategoryRail = (direction) => {
        const el = catRailRef.current;
        if (!el) return;
        const offset = Math.max(220, el.clientWidth * 0.6) * (direction === "left" ? -1 : 1);
        el.scrollBy({ left: offset, behavior: "smooth" });
    };

    const fetchTravelSpots = useCallback(
        async (cursor = null) => {
            try {
                if (cursor) {
                    setIsLoadingMore(true);
                }

                const params = {
                    ...(cursor && { cursor }),
                    ...(debouncedSearch && { search: debouncedSearch }),
                    ...(sortBy === "name" && { ordering: "name" }),
                    ...(sortBy === "desc_name" && { ordering: "-name" }),
                    ...(sortBy === "oldest" && { ordering: "created_at" }),
                    ...(sortBy === "newest" && { ordering: "-created_at" }),
                    ...(sortBy === "most_visited" && { ordering: "-view_count" }),
                    ...(filters.state && { state: filters.state }),
                    ...(filters.district && { district: filters.district }),
                    ...(filters.sub_district && { sub_district: filters.sub_district }),
                    ...(filters.village && { village: filters.village }),
                    ...(filters.category && { category: filters.category }),
                    ...(filters.min_views && { min_views: filters.min_views }),
                };

                const result = await getTravelSpots(params).unwrap();
                const incoming = result.results || [];

                if (cursor) {
                    setSpotFeed((prev) => {
                        const seen = new Set(prev.items.map((item) => item.id));
                        const nextItems = incoming.filter((item) => !seen.has(item.id));
                        return {
                            items: [...prev.items, ...nextItems],
                            batchStart: prev.items.length,
                            batchCount: nextItems.length,
                        };
                    });
                } else {
                    setSpotFeed({
                        items: incoming,
                        batchStart: 0,
                        batchCount: incoming.length,
                    });
                    triggeredCursorRef.current = null;
                }

                setNextCursor(extractCursor(result.next));
                setHasMore(Boolean(result.next));
                setTotalCount(
                    typeof result.count === "number" ? result.count : incoming.length
                );
            } catch (err) {
                console.error("Failed to fetch travel spots:", err);
                triggeredCursorRef.current = null;
            } finally {
                setHasFetchedOnce(true);
                setIsLoadingMore(false);
            }
        },
        [getTravelSpots, debouncedSearch, sortBy, filters]
    );

    // Fetch on initial mount & whenever search/sort/filters change
    useEffect(() => {
        if (!hasMountedRef.current) {
            hasMountedRef.current = true;
            fetchTravelSpots(null);
            return;
        }
        triggeredCursorRef.current = null;
        setSpotFeed({ items: [], batchStart: 0, batchCount: 0 });
        setNextCursor(null);
        setHasMore(false);
        fetchTravelSpots(null);
    }, [fetchTravelSpots]);

    const travelSpots = spotFeed.items;

    // Index of the card marking ~60% exploration of the latest loaded page
    const triggerIndex = useMemo(() => {
        if (travelSpots.length === 0) return -1;
        if (spotFeed.batchCount <= 0) return travelSpots.length - 1;
        const offset60Pct = Math.max(0, Math.ceil(spotFeed.batchCount * 0.6) - 1);
        return Math.min(travelSpots.length - 1, spotFeed.batchStart + offset60Pct);
    }, [spotFeed.batchStart, spotFeed.batchCount, travelSpots.length]);

    // Trigger next page fetch automatically when the user explores 60% of the active batch
    useEffect(() => {
        const targetEl = triggerCardRef.current;
        if (!targetEl || !hasMore || !nextCursor || isLoadingMore || isFetching) {
            return undefined;
        }

        const attemptPrefetch = () => {
            if (!nextCursor || triggeredCursorRef.current === nextCursor) return;
            const pageScrollHeight = document.documentElement?.scrollHeight || 0;
            if (window.scrollY < 24 && pageScrollHeight > window.innerHeight * 1.35) {
                return;
            }
            triggeredCursorRef.current = nextCursor;
            fetchTravelSpots(nextCursor);
        };

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    attemptPrefetch();
                }
            },
            { threshold: 0.05 }
        );
        observer.observe(targetEl);

        let rafId = null;
        const handleScrollCheck = () => {
            if (rafId !== null) return;
            rafId = window.requestAnimationFrame(() => {
                rafId = null;
                if (!triggerCardRef.current) return;
                const rect = triggerCardRef.current.getBoundingClientRect();
                if (rect.top <= window.innerHeight) {
                    attemptPrefetch();
                }
            });
        };

        window.addEventListener("scroll", handleScrollCheck, { passive: true });
        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", handleScrollCheck);
            if (rafId !== null) window.cancelAnimationFrame(rafId);
        };
    }, [triggerIndex, hasMore, nextCursor, isLoadingMore, isFetching, fetchTravelSpots]);

    const handleFilterChange = (key, value) => {
        setFilters((prev) => {
            const next = { ...prev, [key]: value };
            if (key === "state") {
                next.district = "";
                next.sub_district = "";
                next.village = "";
            } else if (key === "district") {
                next.sub_district = "";
                next.village = "";
            } else if (key === "sub_district") {
                next.village = "";
            }
            return next;
        });
    };

    const handleClearAll = () => {
        setSearchTerm("");
        setDebouncedSearch("");
        setSortBy("");
        setFilters({
            state: "",
            district: "",
            sub_district: "",
            village: "",
            category: "",
            min_views: "",
        });
        setIsFilterOpen(false);
    };

    // Reactive dismissible filter chips
    const activeFilterChips = useMemo(() => {
        const chips = [];
        if (debouncedSearch) {
            chips.push({
                key: "search",
                label: `Search: "${debouncedSearch}"`,
                onRemove: () => {
                    setSearchTerm("");
                    setDebouncedSearch("");
                },
            });
        }
        if (filters.category) {
            const cat = categories.find((c) => c.id === String(filters.category));
            chips.push({
                key: "category",
                label: `Category: ${cat?.name || filters.category}`,
                onRemove: () => handleFilterChange("category", ""),
            });
        }
        if (filters.state) {
            const st = states.find((s) => String(s.id) === String(filters.state));
            chips.push({
                key: "state",
                label: `State: ${st?.name || filters.state}`,
                onRemove: () => handleFilterChange("state", ""),
            });
        }
        if (filters.district) {
            const dist = districts.find((d) => String(d.id) === String(filters.district));
            chips.push({
                key: "district",
                label: `District: ${dist?.name || filters.district}`,
                onRemove: () => handleFilterChange("district", ""),
            });
        }
        if (filters.sub_district) {
            const sd = subDistricts.find((item) => String(item.id) === String(filters.sub_district));
            chips.push({
                key: "sub_district",
                label: `Sub-district: ${sd?.name || filters.sub_district}`,
                onRemove: () => handleFilterChange("sub_district", ""),
            });
        }
        if (filters.village) {
            const v = villages.find((item) => String(item.id) === String(filters.village));
            chips.push({
                key: "village",
                label: `Village: ${v?.name || filters.village}`,
                onRemove: () => handleFilterChange("village", ""),
            });
        }
        if (filters.min_views) {
            chips.push({
                key: "min_views",
                label: `Min Views: ${Number(filters.min_views).toLocaleString("en-IN")}+`,
                onRemove: () => handleFilterChange("min_views", ""),
            });
        }
        return chips;
    }, [debouncedSearch, filters, categories, states, districts, subDistricts, villages]);

    const modalFilterCount = [
        filters.state,
        filters.district,
        filters.sub_district,
        filters.village,
        filters.min_views,
    ].filter(Boolean).length;

    const filterConfig = [
        {
            type: "select",
            label: "State",
            value: filters.state,
            onChange: (value) => handleFilterChange("state", value),
            options: stateOptions,
            disabled: isStateLoading,
            placeholder: "All States",
        },
        {
            type: "select",
            label: "District",
            value: filters.district,
            onChange: (value) => handleFilterChange("district", value),
            options: districtOptions,
            disabled: !filters.state || isDistrictLoading,
            placeholder: "All Districts",
        },
        {
            type: "select",
            label: "City / Sub-district",
            value: filters.sub_district,
            onChange: (value) => handleFilterChange("sub_district", value),
            options: subDistrictOptions,
            disabled: !filters.district || isSubDistrictLoading,
            placeholder: "All Sub-districts",
        },
        {
            type: "select",
            label: "Village / Town",
            value: filters.village,
            onChange: (value) => handleFilterChange("village", value),
            options: villageOptions,
            disabled: !filters.sub_district || isVillageLoading,
            placeholder: "All Villages",
        },
        {
            type: "select",
            label: "Minimum Views",
            value: filters.min_views,
            onChange: (value) => handleFilterChange("min_views", value),
            options: minViewsOptions,
            placeholder: "Any Popularity",
        },
    ];

    if (error && travelSpots.length === 0 && !isLoading && hasFetchedOnce) {
        return (
            <ErrorState
                message={extractErrorMessage(error, "Failed to load travel spots. Please try again.")}
                errorType="error"
                onRetry={() => {
                    setHasFetchedOnce(false);
                    fetchTravelSpots(null);
                }}
                retryMsg="Refresh"
            />
        );
    }

    const showShimmer =
        (!hasFetchedOnce && travelSpots.length === 0) ||
        (isFetching && !isLoadingMore && travelSpots.length === 0);
    const showEmptyState = hasFetchedOnce && travelSpots.length === 0 && !isLoading && !isFetching;
    const effectiveTotal = Math.max(totalCount, travelSpots.length);

    const railMaskClass =
        catScrollState.canLeft && catScrollState.canRight
            ? styles.railMaskBoth
            : catScrollState.canLeft
            ? styles.railMaskLeft
            : catScrollState.canRight
            ? styles.railMaskRight
            : "";

    return (
        <PageLayout
            heroEyebrow="India Destination Directory"
            heroEyebrowIcon={<FiMapPin size={12} />}
            heroTitle="Discover India's Heritage, Temples & Scenic Trails"
            heroDescription="Explore curated monuments, forts, waterfalls, and hill viewpoints across every Indian state — complete with visiting hours, entry fees, and location guides."
            heroImage="/images/banners/travelspots-banner.jpg"
            heroImageAlt="Heritage arches overlooking a river valley and Himalayan peaks"
            heroStats={[
                {
                    value: (effectiveTotal || 1385).toLocaleString("en-IN"),
                    label: activeFilterChips.length > 0 ? "Matching" : "Spots",
                },
                {
                    value: (categories.length || 138).toLocaleString("en-IN"),
                    label: "Categories",
                },
                {
                    value: states.length || 36,
                    label: "States & UTs",
                },
            ]}
            fullWidth={true}
        >
                {/* ── Full-Width Search, Compact Filter Controls & Category Highlight Scroller ── */}
                <div className={styles.controlsBand}>
                    <div className={styles.controlsInner}>
                        <div className={styles.toolbarBar}>
                            <form
                                className={styles.searchForm}
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    setDebouncedSearch(searchTerm.trim());
                                }}
                            >
                                <div className={styles.searchBox}>
                                    <div className={styles.searchInputWrap}>
                                        <SimpleInput
                                            name="search"
                                            placeholder="Search spots, cities, landmarks..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            size="md"
                                            inputClassName={styles.mobileCompactInput}
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="md"
                                        icon={<FiSearch size={16} />}
                                        className={styles.searchSubmitBtn}
                                        aria-label="Search travel spots"
                                    >
                                        <span className={styles.btnTextResponsive}>Search</span>
                                    </Button>
                                </div>
                            </form>

                            <div className={styles.controlsContainer}>
                                <SimpleSelect
                                    name="category"
                                    value={filters.category}
                                    onChange={(e) => handleFilterChange("category", e.target.value)}
                                    options={categoryOptions}
                                    disabled={isLoadingCategories}
                                    emptyOption={true}
                                    emptyOptionLabel="All Categories"
                                    size="md"
                                    className={styles.compactSelectItem}
                                    selectClassName={styles.mobileCompactSelect}
                                />

                                <SimpleSelect
                                    name="sort"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    options={sortOptions}
                                    emptyOption={true}
                                    emptyOptionLabel="Newest First"
                                    size="md"
                                    className={styles.compactSelectItem}
                                    selectClassName={styles.mobileCompactSelect}
                                />

                                <div className={styles.filterButtonWrapper}>
                                    <Button
                                        variant="outline"
                                        size="md"
                                        onClick={() => setIsFilterOpen(true)}
                                        icon={<FiFilter size={15} />}
                                        className={styles.filterTriggerBtn}
                                        aria-label="Open destination filters"
                                    >
                                        <span className={styles.btnTextResponsive}>Filters</span>
                                    </Button>
                                    {modalFilterCount > 0 && (
                                        <span className={styles.filterBadge}>{modalFilterCount}</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {categories.length > 0 && (
                            <div className={styles.categoryRailRow} role="region" aria-label="Category tabs">
                                {catScrollState.canLeft && (
                                    <button
                                        type="button"
                                        className={styles.railScrollBtn}
                                        onClick={() => scrollCategoryRail("left")}
                                        aria-label="Scroll categories left"
                                    >
                                        <FiChevronLeft size={16} />
                                    </button>
                                )}

                                <div
                                    ref={catRailRef}
                                    onScroll={updateCatScrollButtons}
                                    className={`${styles.quickCategoriesBar} ${railMaskClass}`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => handleFilterChange("category", "")}
                                        className={`${styles.quickCatChip} ${
                                            !filters.category ? styles.quickCatChipActive : ""
                                        }`}
                                    >
                                        <span>All Spots</span>
                                    </button>
                                    {categories.slice(0, 12).map((cat) => {
                                        const isActive = String(filters.category) === cat.id;
                                        return (
                                            <button
                                                key={cat.id}
                                                type="button"
                                                onClick={() =>
                                                    handleFilterChange("category", isActive ? "" : cat.id)
                                                }
                                                className={`${styles.quickCatChip} ${
                                                    isActive ? styles.quickCatChipActive : ""
                                                }`}
                                            >
                                                <span>{cat.name}</span>
                                                <span className={styles.quickCatCount}>
                                                    {cat.count.toLocaleString("en-IN")}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {catScrollState.canRight && (
                                    <button
                                        type="button"
                                        className={styles.railScrollBtn}
                                        onClick={() => scrollCategoryRail("right")}
                                        aria-label="Scroll categories right"
                                    >
                                        <FiChevronRight size={16} />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Filter Modal ── */}
                <FilterModal
                    isOpen={isFilterOpen}
                    onClose={() => setIsFilterOpen(false)}
                    onClear={handleClearAll}
                    filters={filterConfig}
                    title="Refine Destinations"
                    clearButtonText="Clear All"
                    closeButtonText="Apply & Close"
                    isLoading={
                        isStateLoading ||
                        isDistrictLoading ||
                        isSubDistrictLoading ||
                        isVillageLoading
                    }
                />

                {/* ── Full-Width Content Grid ── */}
                <div className={styles.contentContainer}>
                    {((!showShimmer && !showEmptyState && effectiveTotal > 0) ||
                        activeFilterChips.length > 0) && (
                        <div className={styles.resultsBar}>
                            {!showShimmer && !showEmptyState && effectiveTotal > 0 ? (
                                <p className={styles.resultsCount}>
                                    Showing <strong>{travelSpots.length.toLocaleString("en-IN")}</strong>{" "}
                                    of <strong>{effectiveTotal.toLocaleString("en-IN")}</strong> travel
                                    spots
                                </p>
                            ) : (
                                <span />
                            )}

                            {activeFilterChips.length > 0 && (
                                <div className={styles.activeFiltersRow}>
                                    {activeFilterChips.map((chip) => (
                                        <span key={chip.key} className={styles.activeChip}>
                                            <span>{chip.label}</span>
                                            <button
                                                type="button"
                                                className={styles.activeChipClose}
                                                onClick={chip.onRemove}
                                                aria-label={`Remove ${chip.label}`}
                                            >
                                                <FiX size={13} />
                                            </button>
                                        </span>
                                    ))}
                                    <button
                                        type="button"
                                        className={styles.clearInlineBtn}
                                        onClick={handleClearAll}
                                    >
                                        Clear all
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {showShimmer ? (
                        <div className={styles.spotsGrid}>
                            {Array.from({ length: shimmerCount }).map((_, idx) => (
                                <ShimmerCard key={`shimmer-${idx}`} />
                            ))}
                        </div>
                    ) : showEmptyState ? (
                        <div className={styles.noResults}>
                            <div className={styles.noResultsIconWrap}>
                                <FiCompass />
                            </div>
                            <p className={styles.noResultsMessage}>
                                {activeFilterChips.length > 0
                                    ? "No travel spots match your active search or filters."
                                    : "No travel spots available at the moment."}
                            </p>
                            {activeFilterChips.length > 0 && (
                                <Button variant="primary" size="md" onClick={handleClearAll}>
                                    Reset All Filters
                                </Button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className={styles.spotsGrid}>
                                {travelSpots.map((spot, idx) => {
                                    const isTriggerCard = idx === triggerIndex;
                                    return (
                                        <div
                                            key={spot.id}
                                            ref={isTriggerCard ? triggerCardRef : undefined}
                                            className={styles.gridItemCell}
                                        >
                                            <TravelSpotCard travelSpot={spot} index={idx} />
                                        </div>
                                    );
                                })}

                                {isLoadingMore &&
                                    Array.from({ length: loadMoreShimmerCount }).map((_, idx) => (
                                        <ShimmerCard key={`more-shimmer-${idx}`} />
                                    ))}
                            </div>

                            {isLoadingMore && (
                                <div className={styles.autoLoadStatus} aria-live="polite">
                                    <FiLoader className={styles.spinnerIcon} size={16} />
                                    <span>Loading more travel spots...</span>
                                </div>
                            )}

                            {!hasMore && !isLoadingMore && travelSpots.length > 0 && (
                                <div className={styles.endOfListFooter}>
                                    <span className={styles.endOfListLine} />
                                    <span>
                                        Showing all {effectiveTotal.toLocaleString("en-IN")} matching
                                        travel spots
                                    </span>
                                    <span className={styles.endOfListLine} />
                                </div>
                            )}
                        </>
                    )}
                </div>
        </PageLayout>
    );
}
