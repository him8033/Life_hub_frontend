/**
 * Curated Google Fonts preloaded via next/font/google.
 * Only the default fonts preload eagerly; alternate fonts remain zero-cost
 * until activated via GlobalSystemSetting.font_key / editorial_font_key.
 */

import {
    Assistant,
    DM_Sans,
    Instrument_Serif,
    Inter,
    Lora,
    Playfair_Display,
    Plus_Jakarta_Sans,
    Poppins,
} from "next/font/google";

const assistant = Assistant({
    subsets: ["latin"],
    variable: "--font-pick-assistant",
    preload: true,
});

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-pick-inter",
    preload: false,
});

const plusJakartaSans = Plus_Jakarta_Sans({
    subsets: ["latin"],
    variable: "--font-pick-plus-jakarta-sans",
    preload: false,
});

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
    variable: "--font-pick-poppins",
    preload: false,
});

const dmSans = DM_Sans({
    subsets: ["latin"],
    variable: "--font-pick-dm-sans",
    preload: false,
});

const instrumentSerif = Instrument_Serif({
    subsets: ["latin"],
    weight: "400",
    style: ["normal", "italic"],
    variable: "--font-pick-instrument-serif",
    preload: true,
});

const playfairDisplay = Playfair_Display({
    subsets: ["latin"],
    style: ["normal", "italic"],
    variable: "--font-pick-playfair-display",
    preload: false,
});

const lora = Lora({
    subsets: ["latin"],
    style: ["normal", "italic"],
    variable: "--font-pick-lora",
    preload: false,
});

export function getAllFontVariableClasses() {
    return [
        assistant.variable,
        inter.variable,
        plusJakartaSans.variable,
        poppins.variable,
        dmSans.variable,
        instrumentSerif.variable,
        playfairDisplay.variable,
        lora.variable,
    ].join(" ");
}

export function getDefaultBodyFontClass() {
    return assistant.className;
}
