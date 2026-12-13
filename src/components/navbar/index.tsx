import AnimatedList from "../../components/animatedList";
import MenuToggle from "../../components/menuToggle";
import clsx from "clsx";
import { easeIn, motion, useScroll, useTransform } from "framer-motion";
import { useContext, useState } from "react";
import { ConfigContext } from "../../utils/configContext";
import { withBase } from "../../utils/basePath";
import ThemeSwitcher from "./themeSwitcher";
import LanguageSwitcher from "../languageSwitcher";
import { t } from "../../i18n/ui";
import { homePath } from "../../i18n/locales.mjs";

function Navbar() {
  const {
    name,
    logo,
    showThemeSwitch,
    topNavbar,
    googlePlayLink,
    appStoreLink,
    locale,
  } = useContext(ConfigContext)!;
  const ui = t(locale);

  const [isMobileNavVisible, setIsMobileNavVisible] = useState(false);
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1 / 3], [0, 12], {
    ease: easeIn,
  });
  const width = useTransform(scrollYProgress, [0, 1 / 3], ["100%", "80%"], {
    ease: easeIn,
  });
  const opacity = useTransform(scrollYProgress, [0, 1 / 3], [0, 1], {
    ease: easeIn,
  });

  return (
    <motion.nav
      className="opacity-0 max-w-screen-lg mx-auto sticky top-0 z-50"
      animate={{ opacity: 1 }}
    >
      <motion.div
        style={{
          width:
            isMobileNavVisible || topNavbar.disableWidthAnimation
              ? "100%"
              : width,
          translateY: isMobileNavVisible ? 0 : y,
        }}
        className="will-change-[width,transform] transition-all mx-auto navbar relative px-4 max-md:!w-full"
      >
        <motion.div
          style={{ opacity: isMobileNavVisible ? 1 : opacity }}
          className={clsx(
            "will-change-[border-radius,opacity] transition-all z-[-1] rounded-full absolute left-0 right-0 top-0 bottom-0 bg-base-100 shadow-xl",
            {
              "rounded-none": isMobileNavVisible,
            }
          )}
        />
        <div className="navbar-start">
          <a href={homePath(locale)} className="flex items-center">
            <img className="h-12 rounded-[22%]" src={withBase(logo)} alt={`${name} logo`} width={48} height={48} />
            <span className="mx-1.5 font-display text-lg font-semibold tracking-tight md:text-xl">{name}</span>
          </a>
        </div>
        <div className="navbar-end md:hidden">
          <LanguageSwitcher variant="menu" />
          {showThemeSwitch && <ThemeSwitcher />}
          <MenuToggle
            toggle={() => setIsMobileNavVisible((current) => !current)}
            isOpen={isMobileNavVisible}
          />
        </div>
        <div className="navbar-end hidden font-semibold md:flex">
          <ul className="flex gap-4 px-1 items-center">
            <LanguageSwitcher variant="menu" asListItem align="start" />
            {showThemeSwitch && <li><ThemeSwitcher /></li>}
            {topNavbar.links.map(({ title, href, hrefLang, wideOnly }, index) => (
              <li key={index} className={wideOnly ? "hidden lg:list-item" : undefined}>
                <a
                  className="text-sm whitespace-nowrap link link-hover"
                  href={href}
                  hrefLang={hrefLang}
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
          {topNavbar.cta && appStoreLink && (
            <a data-umami-event="appstore-click" data-umami-event-placement="nav" href={appStoreLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary ml-3 py-4">
              {topNavbar.cta}
            </a>
          )}
        </div>
      </motion.div>
      <AnimatedList
        listKey="mobile-navbar"
        listClassName="absolute bg-base-100 top-20 shadow-lg rounded-b-lg w-full px-4 flex flex-col gap-2 md:hidden"
        isVisible={isMobileNavVisible}
      >
        {topNavbar.links.map(({ title, href, hrefLang }, index) => (
          <motion.a
            key={index}
            className="btn btn-ghost w-full"
            href={href}
            hrefLang={hrefLang}
            variants={{
              show: { x: 0 },
              hidden: { x: "-100%" },
            }}
          >
            {title}
          </motion.a>
        ))}
        <motion.ul
          variants={{
            show: { opacity: 1, y: 0 },
            hidden: { opacity: 0, y: "100%" },
          }}
          className="menu menu-horizontal justify-center py-0 px-1"
        >
          {googlePlayLink && (
            <li className="mb-2">
              <a data-umami-event="playstore-click" data-umami-event-placement="nav" href={googlePlayLink} target="_blank" rel="noopener noreferrer">
                <img className="h-12" src={withBase("/stores/google-play.svg")} alt={ui.appStore.playBadgeAlt} width={144} height={48} />
              </a>
            </li>
          )}
          {appStoreLink && (
            <li className="mb-2">
              <a data-umami-event="appstore-click" data-umami-event-placement="nav" href={appStoreLink} target="_blank" rel="noopener noreferrer">
                <img className="h-12" src={withBase("/stores/app-store.svg")} alt={ui.appStore.menuBadgeAlt} width={144} height={48} />
              </a>
            </li>
          )}
        </motion.ul>
      </AnimatedList>
    </motion.nav>
  );
}

export default Navbar;
