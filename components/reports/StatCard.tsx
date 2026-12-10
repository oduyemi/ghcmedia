"use client";
import type { ElementType } from "react";
import { ArrowUpRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, FreeMode } from "swiper/modules";
import "swiper/css";

type StatCardItem = {
  label: string;
  value: number;
  icon: ElementType;
  tone: string;
};

type StatCardProps = StatCardItem & {
  isLoading?: boolean;
};

type StatsCardProps = {
  cards?: StatCardItem[];
  isLoading?: boolean;
};

function StatCardItemView({
  label,
  value,
  icon: Icon,
  tone,
  isLoading = false,
}: StatCardProps) {
  return (
    <div className="group relative mb-2 flex min-h-[174px] h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#DCE8F5] bg-[#EAF4FF] p-5 shadow-none transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-950/5 dark:border-white/[0.07] dark:bg-[#151E2E] dark:hover:shadow-black/20">
      <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/40 transition-transform duration-500 group-hover:scale-125 dark:bg-white/[0.035]" />

      <div className="pointer-events-none absolute -bottom-12 -left-10 h-28 w-28 rounded-full bg-white/20 dark:bg-white/[0.02]" />

      <div className="relative z-10 flex items-start justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}
        >
          <Icon size={21} strokeWidth={1.8} />
        </div>

        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-slate-500 transition-all duration-300 group-hover:rotate-45 group-hover:bg-[#0B2265] group-hover:text-white dark:bg-white/[0.06] dark:text-slate-400 dark:group-hover:bg-blue-500 dark:group-hover:text-white">
          <ArrowUpRight size={17} />
        </div>
      </div>

      <div className="relative z-10 mt-5 flex items-end justify-between gap-3">
        <h3 className="min-w-0 text-sm font-semibold tracking-tight text-slate-600 dark:text-slate-400">
          {label}
        </h3>

        <span
          className="shrink-0 text-3xl font-bold tracking-tight text-[#0B2265] dark:text-white"
          aria-live="polite"
        >
          {isLoading ? "—" : value.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

export default function StatsCard({
  cards,
  isLoading = false,
  ...singleCard
}: StatsCardProps & Partial<StatCardProps>) {
  if (cards === undefined) {
    if (
      singleCard.label === undefined ||
      singleCard.value === undefined ||
      singleCard.icon === undefined ||
      singleCard.tone === undefined
    ) {
      return null;
    }

    return (
      <StatCardItemView
        label={singleCard.label}
        value={singleCard.value}
        icon={singleCard.icon}
        tone={singleCard.tone}
        isLoading={isLoading}
      />
    );
  }

  if (cards.length === 0) return null;

  return (
    <section className="w-full min-w-0">
      <Swiper
        modules={[Autoplay, FreeMode]}
        spaceBetween={16}
        slidesPerView="auto"
        loop={cards.length > 1}
        speed={4500}
        freeMode={{
          enabled: true,
          momentum: false,
          sticky: false,
        }}
        autoplay={{
          delay: 0,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
          waitForTransition: true,
        }}
        grabCursor
        allowTouchMove
        watchSlidesProgress
        loopAdditionalSlides={cards.length}
        breakpoints={{
          640: { spaceBetween: 16 },
          1024: { spaceBetween: 18 },
          1280: { spaceBetween: 20 },
        }}
        className="stats-card-swiper !pb-3"
      >
        {cards.map((card, index) => (
          <SwiperSlide
            key={`${card.label}-${index}`}
            className="!h-auto !w-[260px] sm:!w-[280px] lg:!w-[290px]"
          >
            <StatCardItemView
              {...card}
              isLoading={isLoading}
            />
          </SwiperSlide>
        ))}
      </Swiper>

      <style jsx global>{`
        .stats-card-swiper .swiper-wrapper {
          transition-timing-function: linear !important;
        }

        .stats-card-swiper .swiper-slide {
          height: auto;
        }

        .stats-card-swiper {
          overflow: hidden;
          cursor: grab;
        }

        .stats-card-swiper:active {
          cursor: grabbing;
        }

        @media (prefers-reduced-motion: reduce) {
          .stats-card-swiper .swiper-wrapper {
            transition-duration: 0ms !important;
          }
        }
      `}</style>
    </section>
  );
}
