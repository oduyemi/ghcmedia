"use client";
import { CalendarCheck2, CalendarClock, FileCheck2, FileClock, TentTree, ArrowUpRight } from "lucide-react";
import type { HistoryStats as HistoryStatsType } from "@/types/service-history";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, FreeMode } from "swiper/modules";
import "swiper/css";
import CardBox from "../../shared/CardBox";


const cards = [
  {
    key: "completedServices",
    label: "Completed services",
    description: "Successfully completed services",
    icon: CalendarCheck2,
    tone: "text-[#00A859]",
    bg: "bg-[#00A859]/10",
    iconBg: "bg-[#00A859]/10",
  },
  {
    key: "scheduledServices",
    label: "Scheduled services",
    description: "Upcoming scheduled services",
    icon: CalendarClock,
    tone: "text-[#00A3E0]",
    bg: "bg-[#00A3E0]/10",
    iconBg: "bg-[#00A3E0]/10",
  },
  {
    key: "publishedReports",
    label: "Published reports",
    description: "Reports available to view",
    icon: FileCheck2,
    tone: "text-[#0B2265] dark:text-[#7EA4FF]",
    bg: "bg-[#0B2265]/10 dark:bg-[#7EA4FF]/10",
    iconBg: "bg-[#0B2265]/10 dark:bg-[#7EA4FF]/10",
  },
  {
    key: "reportsAwaitingReview",
    label: "Awaiting review",
    description: "Reports pending approval",
    icon: FileClock,
    tone: "text-[#E87722]",
    bg: "bg-[#E87722]/10",
    iconBg: "bg-[#E87722]/10",
  },
  {
    key: "specialProgrammes",
    label: "Special programmes",
    description: "Special church programmes",
    icon: TentTree,
    tone: "text-[#B88700]",
    bg: "bg-[#FFC72C]/20",
    iconBg: "bg-[#FFC72C]/20",
  },
  {
    key: "completedServices",
    label: "Completed services",
    description: "Successfully completed services",
    icon: CalendarCheck2,
    tone: "text-[#00A859]",
    bg: "bg-[#00A859]/10",
    iconBg: "bg-[#00A859]/10",
  },
  {
    key: "scheduledServices",
    label: "Scheduled services",
    description: "Upcoming scheduled services",
    icon: CalendarClock,
    tone: "text-[#00A3E0]",
    bg: "bg-[#00A3E0]/10",
    iconBg: "bg-[#00A3E0]/10",
  },
  {
    key: "publishedReports",
    label: "Published reports",
    description: "Reports available to view",
    icon: FileCheck2,
    tone: "text-[#0B2265] dark:text-[#7EA4FF]",
    bg: "bg-[#0B2265]/10 dark:bg-[#7EA4FF]/10",
    iconBg: "bg-[#0B2265]/10 dark:bg-[#7EA4FF]/10",
  },
  {
    key: "reportsAwaitingReview",
    label: "Awaiting review",
    description: "Reports pending approval",
    icon: FileClock,
    tone: "text-[#E87722]",
    bg: "bg-[#E87722]/10",
    iconBg: "bg-[#E87722]/10",
  },
  {
    key: "specialProgrammes",
    label: "Special programmes",
    description: "Special church programmes",
    icon: TentTree,
    tone: "text-[#B88700]",
    bg: "bg-[#FFC72C]/20",
    iconBg: "bg-[#FFC72C]/20",
  },
] as const;

type HistoryStatsProps = {
  stats: HistoryStatsType;
  isAdmin: boolean;
};

export function HistoryStats({
  stats,
  isAdmin,
}: HistoryStatsProps) {
  const visibleCards = cards.filter(
    (card) => card.key !== "reportsAwaitingReview" || isAdmin
  );

  return (
    <section className="w-full min-w-0">
      <Swiper
        modules={[Autoplay, FreeMode]}
        slidesPerView="auto"
        spaceBetween={14}
        loop={visibleCards.length > 3}
        speed={5000}
        freeMode={{
          enabled: true,
          momentum: false,
          sticky: false,
        }}
        autoplay={{
          delay: 0,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        grabCursor
        allowTouchMove
        watchSlidesProgress
        loopAdditionalSlides={visibleCards.length}
        breakpoints={{
          640: {
            spaceBetween: 16,
          },
          1024: {
            spaceBetween: 18,
          },
          1280: {
            spaceBetween: 20,
          },
        }}
        className="history-stats-swiper !pb-2"
      >
        {visibleCards.map((card) => {
          const Icon = card.icon;

          return (
            <SwiperSlide
              key={card.key}
              className="!h-auto !w-[250px] sm:!w-[270px] lg:!w-[285px]"
            >
              <CardBox
                className="group relative flex h-full min-h-[160px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                {/* Decorative background */}
                <div
                  className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full ${card.bg} opacity-50 transition-transform duration-500 group-hover:scale-125`}
                />

                <div className="relative z-10 flex items-start justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconBg}`}
                  >
                    <Icon className={`h-5 w-5 ${card.tone}`} strokeWidth={1.8} />
                  </div>

                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition-colors duration-300 group-hover:bg-[#0B2265] group-hover:text-white dark:bg-slate-800">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>

                <div className="relative z-10 mt-5">
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {card.label}
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {card.description}
                      </p>
                    </div>

                    <span className="shrink-0 text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                      {stats[card.key].toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardBox>
            </SwiperSlide>
          );
        })}
      </Swiper>

      <style jsx global>{`
        .history-stats-swiper .swiper-wrapper {
          transition-timing-function: linear !important;
        }

        .history-stats-swiper .swiper-slide {
          height: auto;
        }

        .history-stats-swiper {
          overflow: hidden;
          cursor: grab;
        }

        .history-stats-swiper:active {
          cursor: grabbing;
        }
      `}</style>
    </section>
  );
}
