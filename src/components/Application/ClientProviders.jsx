"use client";

import { Provider } from "react-redux";
import { ThemeProvider } from "next-themes";
import { usePathname } from "next/navigation";

import { store } from "@/redux/store";
import { SiteSettingsProvider } from "@/context/SiteSettingsContext";
import { SnackbarProvider } from "@/context/SnackbarContext";
import GlobalSnackbarRenderer from "@/components/Application/GlobalSnackbarRenderer";
import SiteNoticesHost from "@/components/Application/SiteNoticesHost";
import { ConfirmProvider } from "@/context/ConfirmContext";
import { ModalProvider } from "@/context/ModalContext";
import { ThemeToggle } from "@/components/common/ThemeToggle";

function ThemeToggleWrapper() {
    const pathname = usePathname();

    // Hide theme toggle on preview and public portfolio/resume pages
    const isPreviewPage =
        pathname?.includes("/portfolio-preview") ||
        pathname?.includes("/resume-preview");

    if (isPreviewPage) {
        return null;
    }

    return (
        <div style={{ position: "fixed", bottom: "20px", right: "20px", zIndex: 99999 }}>
            <ThemeToggle />
        </div>
    );
}

export default function ClientProviders({ bootstrap, serverNowMs = null, children }) {
    return (
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <SiteSettingsProvider initialBootstrap={bootstrap}>
                <Provider store={store}>
                    <SnackbarProvider>
                        <GlobalSnackbarRenderer />
                        <ConfirmProvider>
                            <ModalProvider>
                                <SiteNoticesHost serverNowMs={serverNowMs}>
                                    {children}
                                </SiteNoticesHost>
                            </ModalProvider>
                            <ThemeToggleWrapper />
                        </ConfirmProvider>
                    </SnackbarProvider>
                </Provider>
            </SiteSettingsProvider>
        </ThemeProvider>
    );
}
