import type { ElementType, ReactNode } from "react";


export type Role = "admin" | "member";
export type Props = { role: Role; currentUserId: string };

export type Analytics = {
  filters: { period: string; serviceType: string; operatorId: string };
  overview: { average: number; assessments: number; operators: number; change: number | null; previousAverage: number | null };
  trends: { date: string; average: number; assessments: number }[];
  operatorComparison: { operatorId: string; name: string; average: number; assessments: number }[];
  criteria: { criterion: string; average: number; assessments: number }[];
  services: { serviceType: string; average: number; assessments: number }[];
  ratingDistribution: { rating: string; count: number }[];
  workflow: Record<string, number>;
  operatorOptions: { id: string; name: string }[];
};


export type MetricCardProps = { label: string; value: string; detail: string; icon: ElementType; accent: string };
export type PanelProps = { title: string; subtitle?: string; children: ReactNode; className?: string };
