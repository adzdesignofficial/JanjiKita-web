import Navbar from "./Navbar";
import Footer from "./Footer";
import WhatsAppPopup from "./WhatsAppPopup";

/** Shared chrome (navbar + footer) for the main site pages. */
export default function SiteLayout({ children }) {
  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <Navbar />
      <main>{children}</main>
      <Footer />
      <WhatsAppPopup />
    </div>
  );
}
