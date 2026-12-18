import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";

import { motion } from "framer-motion";
import { useContext, useEffect, useState } from "react";
import { ConfigContext } from "../../../../utils/configContext";
import { useUi } from "../../../../i18n/useUi";
import { Autoplay } from "swiper/modules";
import SectionHeading from "../../../../components/sectionHeading";

function Testimonials() {
  const {
    home: { testimonials },
  } = useContext(ConfigContext)!;
  const ui = useUi();
  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  // Autoplay with a pause control (WCAG 2.2.2); starts paused for people
  // who ask for reduced motion.
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!swiper?.autoplay) return;
    if (playing) swiper.autoplay.start();
    else swiper.autoplay.stop();
  }, [swiper, playing]);

  if (!testimonials) return null;

  return (
    <section className="mx-auto max-w-screen-lg px-4 py-20 md:py-28">
      <SectionHeading
        label={ui.home.testimonialsLabel}
        title={testimonials.title}
        subtitle={testimonials.subtitle}
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className="mt-12"
      >
        <Swiper
          loop
          autoplay={{ delay: 4200, disableOnInteraction: false }}
          modules={[Autoplay]}
          onSwiper={setSwiper}
          spaceBetween={24}
          breakpoints={{
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          slidesPerView={1}
        >
          {testimonials.cards.map(({ name, comment }) => (
            <SwiperSlide className="my-2 !h-auto" key={name}>
              <figure className="flex h-full flex-col justify-between rounded-box border border-base-300 bg-base-100 p-7">
                <blockquote>
                  <span
                    aria-hidden="true"
                    className="font-display text-5xl leading-none text-foil"
                  >
                    &ldquo;
                  </span>
                  <p className="mt-2 text-base-content/80">{comment}</p>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-2.5 border-t border-base-300 pt-4">
                  <span aria-hidden="true" className="foil-tick" />
                  <span className="tick-label text-base-content/70">
                    {name}
                  </span>
                </figcaption>
              </figure>
            </SwiperSlide>
          ))}
        </Swiper>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? ui.home.testimonialsPause : ui.home.testimonialsPlay}
            className="btn btn-circle btn-sm border-0 bg-neutral/70 text-neutral-content hover:bg-neutral"
          >
            {playing ? (
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
                <rect x="3" y="2" width="3.5" height="12" rx="1" />
                <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
                <path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5Z" />
              </svg>
            )}
          </button>
        </div>
      </motion.div>
    </section>
  );
}

export default Testimonials;
