
export type UserRole = "member" | "admin";

export interface ChildItem {
  id?: string;
  name?: string;
  icon?: string;
  children?: ChildItem[];
  item?: unknown;
  url?: string;
  color?: string;
  disabled?: boolean;
  subtitle?: string;
  badge?: boolean;
  badgeType?: string;
  isPro?: boolean;
  roles?: UserRole[];
}

export interface MenuItem {
  heading?: string;
  name?: string;
  icon?: string;
  id?: string;
  to?: string;
  items?: MenuItem[];
  children?: ChildItem[];
  url?: string;
  disabled?: boolean;
  subtitle?: string;
  badgeType?: string;
  badge?: boolean;
  isPro?: boolean;
  roles?: UserRole[];
}

const allRoles: UserRole[] = ["member", "admin"];
const adminOnly: UserRole[] = ["admin"];

const SidebarContent: MenuItem[] = [
  // =========================================================
  // SHARED NAVIGATION
  // =========================================================
  {
    heading: "Workspace",
    roles: allRoles,
    children: [
      {
        id: "dashboard",
        name: "Overview",
        icon: "solar:widget-2-linear",
        url: "/portal",
      },
      {
        id: "services",
        name: "Service History",
        icon: "solar:calendar-linear",
        url: "/portal/services",
      },
      {
        id: "service-analytics",
        name: "Service Analytics",
        icon: "solar:chart-2-linear",
        url: "/portal/analytics",
      },
    ],
  },

  // =========================================================
  // MEMBER WORKSPACE
  // =========================================================
  {
    heading: "My Performance",
    roles: allRoles,
    children: [
      {
        id: "assessments",
        name: "Assessments",
        icon: "solar:clipboard-list-linear",
        url: "/portal/assessments",
      },
      {
        id: "performance-trends",
        name: "Performance Trends",
        icon: "solar:graph-up-linear",
        url: "/portal/performance",
      },
      {
        id: "feedback",
        name: "Feedback",
        icon: "solar:chat-round-line-linear",
        url: "/portal/feedback",
      },
    ],
  },

  {
    heading: "My Responsibilities",
    roles: allRoles,
    children: [
      {
        id: "assigned-services",
        name: "Assigned Services",
        icon: "solar:user-check-linear",
        url: "/portal/assigned-services",
        subtitle: "Services assigned to you",
      },
      {
        id: "checklist",
        name: "Pre-service Checklist",
        icon: "solar:checklist-minimalistic-linear",
        url: "/portal/checklists",
      },
      {
        id: "submit-assessment",
        name: "Submit Assessment",
        icon: "solar:clipboard-add-linear",
        url: "/portal/submit-assessment",
      },
    ],
  },

  // =========================================================
  // SHARED REPORTS
  // =========================================================
  {
    heading: "Reports",
    roles: allRoles,
    children: [
      {
        id: "reports",
        name: "Reports",
        icon: "solar:document-text-linear",
        url: "/portal/reports",
      },
      // {
      //   id: "my-reports",
      //   name: "My Reports",
      //   icon: "solar:folder-with-files-linear",
      //   url: "/portal/my-reports",
      // },
    ],
  },

  // =========================================================
  // ADMINISTRATION
  // =========================================================
  {
    heading: "Administration",
    roles: adminOnly,
    children: [
      {
        id: "members",
        name: "Members",
        icon: "solar:users-group-rounded-linear",
        url: "/portal/admin/members",
      },
      {
        id: "assignments",
        name: "Service Assignments",
        icon: "solar:user-check-rounded-linear",
        url: "/portal/admin/assignments",
      },
      {
        id: "occurrences",
        name: "Service Occurrences",
        icon: "solar:calendar-mark-linear",
        url: "/portal/admin/services",
      },
    ],
  },

  // =========================================================
  // ADMIN REVIEW WORKSPACE
  // =========================================================
  {
    heading: "Review & Approval",
    roles: adminOnly,
    children: [
      {
        id: "assessment-reviews",
        name: "Assessment Reviews",
        icon: "solar:clipboard-check-linear",
        url: "/portal/admin/assessments",
      },
      {
        id: "checklist-reviews",
        name: "Checklist Reviews",
        icon: "solar:checklist-linear",
        url: "/portal/admin/checklists",
      },
      {
        id: "report-management",
        name: "Manage Reports",
        icon: "solar:documents-linear",
        url: "/portal/admin/reports",
      },
    ],
  },

  // =========================================================
  // CONFIGURATION
  // =========================================================
  {
    heading: "Configuration",
    roles: adminOnly,
    children: [
      {
        id: "assessment-templates",
        name: "Assessment Templates",
        icon: "solar:document-add-linear",
        url: "/portal/admin/assessment-templates",
      },
      {
        id: "checklist-templates",
        name: "Checklist Templates",
        icon: "solar:checklist-minimalistic-linear",
        url: "/portal/admin/checklist-templates",
      },
      {
        id: "special-programmes",
        name: "Special Programmes",
        icon: "solar:calendar-add-linear",
        url: "/portal/admin/programmes",
      },
      {
        id: "audit-activity",
        name: "Audit Activity",
        icon: "solar:history-linear",
        url: "/portal/admin/activity",
      },
    ],
  },

  // =========================================================
  // ACCOUNT
  // =========================================================
  {
    heading: "Account",
    roles: allRoles,
    children: [
      {
        id: "profile",
        name: "My Profile",
        icon: "solar:user-circle-linear",
        url: "/portal/profile",
      },
      {
        id: "settings",
        name: "Settings",
        icon: "solar:settings-linear",
        url: "/portal/settings",
      },
    ],
  },
];

export default SidebarContent;
