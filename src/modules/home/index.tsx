import { MotionConfig } from "framer-motion";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import AppBanner from "../../components/appBanner";
import { ConfigContext } from "../../utils/configContext";
import type { TemplateConfig } from "../../utils/configType";
import type { BlogTeaser } from "../../content/blog";
import Header from "./_components/header";
import Features from "./_components/features";
import UseCases from "./_components/useCases";
import Gallery from "./_components/gallery";
import VideoDemo from "./_components/videoDemo";
import Faq from "./_components/faq";
import HowItWorks from "./_components/howItWorks";
import Testimonials from "./_components/testimonials";
import WritingSection from "./_components/writing";
import StickyDownload from "../../components/stickyDownload";
import SectionCta from "../../components/sectionCta";
import { t } from "../../i18n/ui";

interface Props {
  config: TemplateConfig;
  posts?: BlogTeaser[];
}

function Home({ config, posts = [] }: Props) {
  const ui = t(config.locale);
  return (
    <ConfigContext.Provider value={config}>
      <MotionConfig reducedMotion="user">
        <Navbar />
        <Header />
        <Features />
        <UseCases />
        <SectionCta text={ui.home.ctaReady} variant="minimal" ctaId="home-cta-1-inline" />
        <HowItWorks />
        <VideoDemo />
        <Gallery />
        <SectionCta text={ui.home.ctaJoin} variant="minimal" ctaId="home-cta-2-inline" />
        <Testimonials />
        <WritingSection posts={posts} />
        <Faq />
        <AppBanner />
        <Footer />
        <StickyDownload />
      </MotionConfig>
    </ConfigContext.Provider>
  );
}

export default Home;