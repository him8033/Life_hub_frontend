"use client";

import "./globals.css";
import { Assistant, Instrument_Serif } from "next/font/google";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { SnackbarProvider } from "@/context/SnackbarContext";
import GlobalSnackbarRenderer from "@/components/Application/GlobalSnackbarRenderer";
import { ConfirmProvider } from "@/context/ConfirmContext";
import { ModalProvider } from '@/context/ModalContext';
import { ThemeProvider } from "next-themes";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { usePathname } from "next/navigation";

const assistant = Assistant({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-sans",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-editorial",
});

function ThemeToggleWrapper() {
  const pathname = usePathname();

  // Hide theme toggle on preview and public portfolio/resume pages
  const isPreviewPage = pathname?.includes('/portfolio-preview') ||
    pathname?.includes('/resume-preview');

  if (isPreviewPage) {
    return null;
  }

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 99999 }}>
      <ThemeToggle />
    </div>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${assistant.className} ${assistant.variable} ${instrumentSerif.variable} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Provider store={store}>
            <SnackbarProvider>
              <GlobalSnackbarRenderer />
              <ConfirmProvider>
                <ModalProvider>
                  {children}
                </ModalProvider>
                <ThemeToggleWrapper />
              </ConfirmProvider>
            </SnackbarProvider>
          </Provider>
        </ThemeProvider>
      </body>
    </html>
  );
}