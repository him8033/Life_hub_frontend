/**
 * Blueprint data & default fallback metrics for the 15-section LifeHub Landing Page.
 * Structure follows the 15-section business landing architecture (Navbar -> Footer).
 */

import { ROUTES } from "@/routes/routes.constants";

export const SECTION_STEPS = [
    { num: "01", id: "top", label: "Navbar" },
    { num: "02", id: "hero", label: "Hero" },
    { num: "03", id: "trusted", label: "Trusted Coverage" },
    { num: "04", id: "about", label: "About Us" },
    { num: "05", id: "services", label: "Services" },
    { num: "06", id: "why-us", label: "Why Choose Us" },
    { num: "07", id: "numbers", label: "Numbers" },
    { num: "08", id: "process", label: "Process" },
    { num: "09", id: "showcase", label: "Showcase" },
    { num: "10", id: "team", label: "Team" },
    { num: "11", id: "testimonials", label: "Testimonials" },
    { num: "12", id: "plans", label: "Plans" },
    { num: "13", id: "faq", label: "FAQ" },
    { num: "14", id: "contact", label: "Contact" },
    { num: "15", id: "footer", label: "Footer" },
];

export const DEFAULT_PUBLIC_SUMMARY = {
    stats: {
        total_spots: 1385,
        total_categories: 138,
        total_states: 36,
        total_districts: 782,
        total_pincodes: 673526,
        total_spot_views: 5,
        total_portfolios: 2,
        total_resumes: 2,
        total_snapshots: 2,
        total_users: 3,
    },
    featured_spots: [
        {
            travelspot_id: "trv_lotus",
            name: "Lotus Temple",
            slug: "lotus-temple",
            short_description: "White marble Baha'i House of Worship known for its iconic lotus-shaped architectural petals in New Delhi.",
            view_count: 2,
            state: "Delhi",
            district: null,
            categories: ["Heritage Site", "Photography Spot"],
            primary_image: null,
        },
        {
            travelspot_id: "trv_redfort",
            name: "Red Fort",
            slug: "red-fort",
            short_description: "Grand Mughal fortress in Old Delhi built from red sandstone, a UNESCO World Heritage landmark.",
            view_count: 1,
            state: "Delhi",
            district: null,
            categories: ["Heritage Site", "Architecture"],
            primary_image: null,
        },
        {
            travelspot_id: "trv_banglasahib",
            name: "Gurudwara Bangla Sahib",
            slug: "gurudwara-bangla-sahib",
            short_description: "Prominent Sikh house of worship celebrated for its golden domes, sacred sarovar, and community langar.",
            view_count: 1,
            state: "Delhi",
            district: null,
            categories: ["Spiritual", "Cultural"],
            primary_image: null,
        },
        {
            travelspot_id: "trv_sheetlamata",
            name: "Sheetla Mata Mandir",
            slug: "sheetla-mata-mandir",
            short_description: "Major pilgrimage shrine in Gurugram welcoming visitors across Haryana and NCR year-round.",
            view_count: 1,
            state: "Haryana",
            district: null,
            categories: ["Pilgrimage", "Temple"],
            primary_image: null,
        },
    ],
    popular_categories: [
        { spotcategory_id: "cat_1", name: "Photography Spot", slug: "photography-spot", spot_count: 1348 },
        { spotcategory_id: "cat_2", name: "Instagrammable Place", slug: "instagrammable-place", spot_count: 715 },
        { spotcategory_id: "cat_3", name: "Heritage Site", slug: "heritage-site", spot_count: 617 },
        { spotcategory_id: "cat_4", name: "Viewpoint", slug: "viewpoint", spot_count: 524 },
        { spotcategory_id: "cat_5", name: "Trekking Destination", slug: "trekking-destination", spot_count: 340 },
        { spotcategory_id: "cat_6", name: "Hiking Trail", slug: "hiking-trail", spot_count: 338 },
    ],
};

export const TRUSTED_CAPABILITIES = [
    { name: "36 States & UTs", sub: "Full India Coverage", key: "geo" },
    { name: "6.73L+ Pincodes", sub: "Postal Precision", key: "pin" },
    { name: "OTP + JWT Auth", sub: "Session Revocation", key: "sec" },
    { name: "ATS Resume PDF", sub: "1-Click Export", key: "pdf" },
    { name: "Portfolio Analytics", sub: "Visitor Tracking", key: "chart" },
    { name: "Cloudinary Media", sub: "Optimized Delivery", key: "cloud" },
];

export const WHY_CHOOSE_ITEMS = [
    {
        title: "673,526 Verified Indian Pincodes & 5-Level Geo Tree",
        sub: "Drill accurately across Country, State, District, Sub-District, Village, and Pincode without third-party guesswork.",
    },
    {
        title: "Radius-Based Nearby Travel Radar",
        sub: "Explore attractions around any spot by distance, opening hours, entry fee, and category filters.",
    },
    {
        title: "Build Once via Reusable Profile Snapshots",
        sub: "Store education, experience, skills, projects & achievements in one snapshot and reuse across resumes & portfolios.",
    },
    {
        title: "Session-Level JWT Security & Admin Audit Trails",
        sub: "Every login, OTP attempt, active browser session, and role permission is monitored with instant revocation.",
    },
];

export const PROCESS_STEPS = [
    {
        step: "01",
        title: "Sign Up & Verify",
        desc: "Create your account with OTP verification or social sign-in in under 30 seconds.",
    },
    {
        step: "02",
        title: "Discover Destinations",
        desc: "Filter curated travel spots across 36 states, inspect timings, fees, and explore nearby attractions.",
    },
    {
        step: "03",
        title: "Craft Your Career Snapshot",
        desc: "Organize projects, skills, certifications, and timelines once into modular versions.",
    },
    {
        step: "04",
        title: "Publish & Track Results",
        desc: "Export clean PDF resumes, publish custom portfolio links, and monitor live view analytics.",
    },
];

export const TEAM_MEMBERS = [
    {
        initials: "AT",
        name: "Atlas Curation Desk",
        role: "Travel & Geo Indexing",
        bio: "Maintains verified state, district, village & postal metadata alongside landmark guides across India.",
    },
    {
        initials: "CS",
        name: "Career Studio Team",
        role: "Resumes & Portfolios",
        bio: "Designs structured multi-template resume exporters and modular portfolio themes with analytics.",
    },
    {
        initials: "SA",
        name: "Security & RBAC Core",
        role: "Auth & Session Shield",
        bio: "Powers per-session JWT validation, dynamic OTP rules, role permissions & email template engines.",
    },
];

export const TESTIMONIALS = [
    {
        quote: "Having curated Indian heritage spots with exact opening timings and nearby places in one fast view saved hours of trip research.",
        author: "Neha Sharma",
        location: "New Delhi, IN",
        rating: "4.9",
    },
    {
        quote: "The Pincode Finder and 5-tier district drill-down helped our logistics team verify rural sub-districts in seconds.",
        author: "Rakesh Das",
        location: "Durgapur, WB",
        rating: "5.0",
    },
    {
        quote: "I created one Profile Snapshot and spun up both a clean single-column PDF resume and a live portfolio link before interviews.",
        author: "Ankit Agarwal",
        location: "Bengaluru, KA",
        rating: "4.9",
    },
];

export const PLANS_DATA = [
    {
        tier: "Explorer",
        price: "Free",
        period: "Open Public Access",
        popular: false,
        ctaLabel: "Explore Spots",
        href: ROUTES.PUBLIC.TRAVELSPOTS,
        features: [
            "Browse 1,385+ curated Travel Spots",
            "Search 673K+ Indian Pincodes",
            "Nearby attraction radius finder",
            "Public shareable spot guides",
        ],
    },
    {
        tier: "Creator Studio",
        price: "₹0",
        period: "Free Registered Account",
        popular: true,
        ctaLabel: "Create Free Account",
        href: ROUTES.AUTH.REGISTER,
        features: [
            "Everything in Explorer tier",
            "Versioned Career Profile Snapshots",
            "PDF Resume Builder & Live Preview",
            "Public Portfolio Sites with View Analytics",
            "Submit & manage your Travel Spots",
        ],
    },
    {
        tier: "Admin Command",
        price: "RBAC",
        period: "Team & Governance",
        popular: false,
        ctaLabel: "Open Dashboard",
        href: ROUTES.DASHBOARD.HOME,
        features: [
            "Platform analytics & live growth charts",
            "Granular Roles & Permission control",
            "Instant active session revocation",
            "Dynamic HTML Email Template editor",
        ],
    },
];

export const FAQ_ITEMS = [
    {
        q: "Is LifeHub completely free for exploring travel destinations and pincodes?",
        a: "Yes. Public visitors can explore all active Travel Spots, check timings, entry fees, and nearby places, and search the complete Indian Pincode hierarchy without paying a rupee.",
    },
    {
        q: "How does the Resume & Portfolio Builder work after creating an account?",
        a: "Instead of re-typing your bio for every role, you create reusable Profile Snapshots containing your education, work experience, skills, projects, and links, then generate PDF resumes and public portfolio sites directly from them.",
    },
    {
        q: "How accurate is LifeHub's Indian location directory?",
        a: "LifeHub indexes all 36 States/UTs, 782 districts, and 673,526 postal pincodes down to sub-district and village levels, powering both our public Pincode Finder and TravelSpot geo-tagging.",
    },
    {
        q: "How does LifeHub protect user accounts and admin sessions?",
        a: "Authentication combines short-lived JWT access tokens, silent refresh rotation, OTP verification with dynamic max attempts, full Login History auditing, and instant server-side SessionValidationMiddleware revocation.",
    },
];
