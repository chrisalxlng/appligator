import { useTranslation } from "react-i18next";
import desktopDe from "./assets/applications-desktop-de.webp";
import desktopEn from "./assets/applications-desktop-en.webp";
import mobileDe from "./assets/applications-mobile-de.webp";
import mobileEn from "./assets/applications-mobile-en.webp";

export function useScreenshots() {
  const { i18n } = useTranslation();
  return i18n.language === "de"
    ? { desktop: desktopDe, mobile: mobileDe }
    : { desktop: desktopEn, mobile: mobileEn };
}
