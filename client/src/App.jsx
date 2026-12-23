import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Moon, Phone, Sun } from "lucide-react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Contact from "./pages/Contact";
import Landing from "./pages/Landing";
import { pageMeta } from "./utils/seo";
import { SmartLink } from "./components/Media";
import OfferPopup from "./components/OfferPopup";
import { useContent } from "./context/ContentContext";
import { useTheme } from "./context/ThemeContext";
import { EASE } from "./components/motion";

// A link such as "/projects" or "/contact#form" belongs to a page that the admin can switch off.
const isLinkOn = (pages, to = "", home = {}) => {
  const [path, hash] = to.split("#");
  const key = path.split("?")[0].replace(/^\//, "");
  // "/#services" and "/#about" are sections of the Home page: they follow that section's switch.
  if (!key) return !hash || home[hash]?.visible !== false;
  return !pages[key] || pages[key].enabled;
};

function setMeta(selector, create, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  if (el.tagName === "LINK") el.href = value;
  else el.content = value;
}

// Page title, description, canonical address, share image and favicon. The server already sends the same tags in the
// HTML for search engines; this keeps them right while visitors move between pages without a reload.
function useHead(content, pathname) {
  const { site } = content;
  useEffect(() => {
    const { title, description } = pageMeta(content, pathname);
    document.title = title;
    const meta = (attr, name) => () => Object.assign(document.createElement("meta"), { [attr]: name });
    const url = window.location.origin + pathname;
    setMeta('meta[name="description"]', meta("name", "description"), description);
    setMeta('meta[property="og:title"]', meta("property", "og:title"), title);
    setMeta('meta[property="og:description"]', meta("property", "og:description"), description);
    setMeta('meta[property="og:url"]', meta("property", "og:url"), url);
    setMeta('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), url);
    if (site.ogImage) setMeta('meta[property="og:image"]', meta("property", "og:image"), site.ogImage);
    // (the old default was the wide logo, which is unreadable as a tab icon: keep the square brand icon unless a different one was chosen)
    if (site.favicon && site.favicon !== "/uploads/logo-300.png") setMeta('link[rel="icon"]', () => Object.assign(document.createElement("link"), { rel: "icon" }), site.favicon);
  }, [content, pathname, site]);
}

// Light-background logo in the header, white-text version on the dark footer and in dark mode.
function Logo({ light = false }) {
  const { site } = useContent();
  const { theme } = useTheme();
  const src = ((light || theme === "dark") && site.logoLight) || site.logo;
  return (
    <Link to="/" className="logo" aria-label={`${site.name} — home`}>
      {src ? (
        <img src={src} alt={site.name} width="220" height="48" />
      ) : (
        <strong>{site.name}</strong>
      )}
    </Link>
  );
}

function Layout() {
  const content = useContent();
  const { site, pages, nav, headerCta, footer, home } = content;
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggle: toggleTheme } = useTheme();
  const dark = theme === "dark";
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  useHead(content, pathname);

  // Go to the top on page change, or to the #section when one is given.
  useEffect(() => {
    setOpen(false);
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    const t = setTimeout(
      () =>
        document
          .getElementById(hash.slice(1))
          ?.scrollIntoView({ behavior: "smooth" }),
      120,
    );
    return () => clearTimeout(t);
  }, [pathname, hash]);

  // While the full-screen menu is open: freeze page scroll, close on Esc or when the screen grows to desktop.
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth > 900 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  // Header hides while scrolling down and returns on scroll up.
  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 40);
    setHidden(y > scrollY.getPrevious() && y > 220 && !open);
  });

  const isActive = (to) =>
    to === "/"
      ? pathname === "/" && !hash
      : to.startsWith("/#")
        ? pathname === "/" && hash === to.slice(1)
        : pathname === to;

  const on = (l) => isLinkOn(pages, l.to, home);
  const headerLinks = nav.filter((l) => l.header && on(l));
  const footerLinks = nav.filter((l) => l.footer && on(l));
  const showCta = headerCta.visible && isLinkOn(pages, headerCta.to, home);
  const services = home.services.items;

  return (
    <>
      <motion.div className="progress" style={{ scaleX: progress }} />
      <header
        className={`header ${scrolled ? "is-scrolled" : ""} ${hidden ? "is-hidden" : ""} ${open ? "menu-open" : ""}`}
      >
        <div className="container header__bar">
          <Logo />
          <nav className="nav" aria-label="Main">
            {headerLinks.map((l) => (
              <SmartLink
                key={l.id}
                to={l.to}
                className={isActive(l.to) ? "active" : ""}
              >
                {l.label}
              </SmartLink>
            ))}
          </nav>
          <div className="header__actions">
            {headerCta.showThemeToggle !== false && <button
              type="button"
              className="theme-btn"
              onClick={toggleTheme}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Light mode" : "Dark mode"}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>}
            {showCta && (
              <SmartLink to={headerCta.to} className="btn header__cta">
                {headerCta.label}
              </SmartLink>
            )}
            <button
              type="button"
              className={`menu-btn ${open ? "is-open" : ""}`}
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <span className="burger" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mnav"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.45, ease: EASE } }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <nav className="mnav__links" aria-label="Main">
              {headerLinks.map((l, i) => (
                <motion.div
                  key={l.id}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.2 + i * 0.07, duration: 0.75, ease: EASE } }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                >
                  <SmartLink
                    to={l.to}
                    className={`mnav__link ${isActive(l.to) ? "active" : ""}`}
                    onClick={() => setOpen(false)}
                  >
                    <span className="mnav__num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="mnav__label">{l.label}</span>
                    <ArrowUpRight size={22} className="mnav__arrow" />
                  </SmartLink>
                </motion.div>
              ))}
            </nav>
            <motion.div
              className="mnav__foot"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.25 + headerLinks.length * 0.07, duration: 0.75, ease: EASE } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              {showCta && (
                <SmartLink to={headerCta.to} className="btn mnav__cta" onClick={() => setOpen(false)}>
                  {headerCta.label} <ArrowRight size={18} />
                </SmartLink>
              )}
              <div className="mnav__meta">
                {site.phone && (
                  <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`}>
                    <Phone size={16} /> {site.phone}
                  </a>
                )}
                {site.email && (
                  <a href={`mailto:${site.email}`}>
                    <Mail size={16} /> {site.email}
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <Outlet />
      </motion.main>
      <footer className="footer">
        <div className="container footer__grid">
          <div className="footer__brand">
            <Logo light />
            {footer.showAbout !== false && <p>
              {site.tagline}. {footer.about}
            </p>}
            {footer.buttonVisible && isLinkOn(pages, footer.buttonTo, home) && (
              <SmartLink to={footer.buttonTo} className="footer__btn">
                {footer.buttonLabel} <ArrowRight size={16} />
              </SmartLink>
            )}
          </div>
          {footer.showQuickLinks !== false && footerLinks.length > 0 && <nav className="footer__col" aria-label="Quick links">
            <h3>{footer.quickLinksTitle}</h3>
            {footerLinks.map((l) => (
              <SmartLink key={l.id} to={l.to}>
                {l.label}
              </SmartLink>
            ))}
          </nav>}
          {footer.showServices && home.services.visible !== false && services.length > 0 && (
            <div className="footer__col">
              <h3>{footer.servicesTitle}</h3>
              {services.slice(0, Number(footer.servicesLimit) > 0 ? Number(footer.servicesLimit) : undefined).map((c) => (
                <SmartLink key={c.id} to={home.services.cardLink}>
                  {c.name}
                </SmartLink>
              ))}
            </div>
          )}
          {footer.showServices && (content.seo?.landing || []).some((l) => l.visible !== false) && (
            <nav className="footer__col" aria-label="Explore">
              <h3>Explore</h3>
              {content.seo.landing.filter((l) => l.visible !== false).map((l) => (
                <SmartLink key={l.slug} to={`/${l.slug}`}>{l.h1}</SmartLink>
              ))}
            </nav>
          )}
          {footer.showContact !== false && <div className="footer__col">
            <h3>{footer.contactTitle}</h3>
            {footer.showPhone !== false && site.phone && !site.phoneHidden && (
              <p>
                <Phone size={16} /> {site.phone}
              </p>
            )}
            {footer.showEmail !== false && site.email && !site.emailHidden && (
              <p>
                <Mail size={16} /> {site.email}
              </p>
            )}
            {footer.showAddress !== false && site.address && !site.addressHidden && (
              <p>
                <MapPin size={16} /> {site.address}
              </p>
            )}
          </div>}
        </div>
        <div className="footer__bottom">
          <div className="container">
            © {new Date().getFullYear()} {site.name}. {footer.copyright}
          </div>
        </div>
      </footer>
    </>
  );
}

export default function App() {
  const { pages } = useContent();
  return (
    <MotionConfig reducedMotion="user">
      <OfferPopup />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route
            path="projects"
            element={
              pages.projects.enabled ? (
                <Projects />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="contact"
            element={
              pages.contact.enabled ? <Contact /> : <Navigate to="/" replace />
            }
          />
          <Route path=":slug" element={<Landing />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </MotionConfig>
  );
}
