"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import CardBox from "../shared/CardBox";
import {ArrowUpRight, CalendarDays, ClipboardCheck, FileText, MessageSquareText, UsersRound, BookOpenCheck} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, FreeMode } from "swiper/modules";
import "swiper/css";


export type UserRole = "admin" | "member";


export interface TopCardStats {
  scheduledServices: number;
  assessments: number;
  checklists: number;
  teamMembers?: number;
  pendingReviews?: number;
  publishedReports: number;
}

interface DashboardStatsResponse {
  success: boolean;
  stats: TopCardStats;
  message?: string;
}

interface TopCardInfo {
  title: string;
  description: string;
  value: number;
  href: string;
  icon: React.ElementType;
  background: string;
  iconBackground: string;
  iconColor: string;
}

interface TopCardsProps {
  role?: UserRole;
  stats?: Partial<TopCardStats>;
}

const emptyStats: TopCardStats = {
  scheduledServices: 0,
  assessments: 0,
  checklists: 0,
  teamMembers: 0,
  pendingReviews: 0,
  publishedReports: 0,
};

export const TopCards = ({
  role = "member",
  stats,
}: TopCardsProps) => {
  const [fetchedStats, setFetchedStats] =
    useState<Partial<TopCardStats>>({});

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchDashboardStats = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch("/api/dashboard/stats", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
          },
        });

        const result =
          (await response.json()) as DashboardStatsResponse;

        if (!response.ok || !result.success || !result.stats) {
          throw new Error(
            result.message || "Unable to load dashboard statistics."
          );
        }

        setFetchedStats(result.stats);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        console.error("Dashboard statistics fetch error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load dashboard statistics."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchDashboardStats();

    return () => controller.abort();
  }, [role]);

  const cardStats: TopCardStats = {
    ...emptyStats,
    ...stats,
    ...fetchedStats,
  };

  const cards: TopCardInfo[] = [
    {
      title: "Services",
      description:
        role === "admin"
          ? "Upcoming scheduled church services"
          : "Your upcoming assigned services",
      value: cardStats.scheduledServices,
      href: "/portal/services",
      icon: CalendarDays,
      background: "bg-[#EAF4FF]",
      iconBackground: "bg-[#D5E9FF]",
      iconColor: "text-[#0B2265]",
    },
    {
      title: "Assessments",
      description:
        role === "admin"
          ? "Total team assessments"
          : "Your assessment records",
      value: cardStats.assessments,
      href:
        role === "admin"
          ? "/portal/admin/assessments"
          : "/portal/my-assessments",
      icon: ClipboardCheck,
      background: "bg-[#E9F8F5]",
      iconBackground: "bg-[#D0F0E8]",
      iconColor: "text-[#00866A]",
    },
    {
      title: "Checklists",
      description:
        role === "admin"
          ? "Total checklist submissions"
          : "Your checklist submissions",
      value: cardStats.checklists,
      href: "/portal/checklists",
      icon: BookOpenCheck,
      background: "bg-[#FFF7E8]",
      iconBackground: "bg-[#FFEBC2]",
      iconColor: "text-[#B7791F]",
    },
    {
      title: "Reports",
      description: "View published reports",
      value: cardStats.publishedReports,
      href: "/portal/reports",
      icon: FileText,
      background: "bg-[#EAF7FF]",
      iconBackground: "bg-[#D0EDFF]",
      iconColor: "text-[#1683B8]",
    },

    ...(role === "admin"
      ? [
          {
            title: "Team Members",
            description: "Manage your church team",
            value: cardStats.teamMembers ?? 0,
            href: "/portal/admin/members",
            icon: UsersRound,
            background: "bg-[#F1EDFF]",
            iconBackground: "bg-[#E2D9FF]",
            iconColor: "text-[#6941C6]",
          },
          {
            title: "Pending Reviews",
            description:
              "Assessments and checklists awaiting review",
            value: cardStats.pendingReviews ?? 0,
            href: "/portal/admin/assessments",
            icon: MessageSquareText,
            background: "bg-[#FFF0ED]",
            iconBackground: "bg-[#FFDDD5]",
            iconColor: "text-[#D65A3A]",
          },
        ]
      : []),
  ];

  return (
    <section className="w-full min-w-0">
      <Swiper
        modules={[Autoplay, FreeMode]}
        spaceBetween={14}
        slidesPerView="auto"
        loop={cards.length > 3}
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
        loopAdditionalSlides={cards.length}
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
        className="top-cards-swiper !pb-2"
      >
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <SwiperSlide
              key={card.title}
              className="!h-auto !w-[260px] sm:!w-[280px] lg:!w-[290px]"
            >
              <Link
                href={card.href}
                className="group block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#00A3E0] focus-visible:ring-offset-2"
              >
                <CardBox
                  className={`relative flex h-full min-h-[174px] flex-col justify-between overflow-hidden rounded-2xl border border-black/[0.035] ${card.background} p-5 shadow-none transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg`}
                >
                  <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/30 transition-transform duration-500 group-hover:scale-125" />

                  <div className="relative z-10 flex items-start justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconBackground} ${card.iconColor}`}
                    >
                      <Icon size={21} strokeWidth={1.8} />
                    </div>

                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/60 text-slate-500 transition-all duration-300 group-hover:bg-[#0B2265] group-hover:text-white">
                      <ArrowUpRight size={17} />
                    </div>
                  </div>

                  <div className="relative z-10 mt-5">
                    <div className="flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold tracking-tight text-slate-800">
                          {card.title}
                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {card.description}
                        </p>
                      </div>

                      <span
                        className="shrink-0 text-3xl font-bold tracking-tight text-[#0B2265]"
                        aria-live="polite"
                      >
                        {isLoading
                          ? "—"
                          : card.value.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardBox>
              </Link>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {error && (
        <p
          role="alert"
          className="mt-2 text-xs text-red-500"
        >
          Unable to refresh dashboard statistics. Displaying available values.
        </p>
      )}

      <style jsx global>{`
        .top-cards-swiper .swiper-wrapper {
          transition-timing-function: linear !important;
        }

        .top-cards-swiper .swiper-slide {
          height: auto;
        }

        .top-cards-swiper {
          overflow: hidden;
          cursor: grab;
        }

        .top-cards-swiper:active {
          cursor: grabbing;
        }

        @media (prefers-reduced-motion: reduce) {
          .top-cards-swiper .swiper-wrapper {
            transition-duration: 0ms !important;
          }
        }
      `}</style>
    </section>
  );
};
