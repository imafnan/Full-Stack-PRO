import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CustomCursor } from "@/components/animations/CustomCursor";
import { Preloader, ScrollProgress, SmoothScroll } from "@/components/animations/SmoothScroll";

export default function PortfolioLayout({ children }: { children: ReactNode }) {
  return (
    <SmoothScroll>
      <Preloader />
      <ScrollProgress />
      <CustomCursor />
      <Header />
      <main id="main-content">{children}</main>
      <Footer />
    </SmoothScroll>
  );
}
