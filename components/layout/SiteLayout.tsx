import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { AnnouncementBar } from "@/components/shared/AnnouncementBar";

export function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}
