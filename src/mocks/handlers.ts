import { http, HttpResponse } from "msw";
import { SEED_CAREERS, SKILL_TAXONOMY } from "../data/taxonomy";
import { SEED_NOTIFICATIONS, SEED_OPPORTUNITIES } from "./fixtures";

/**
 * MSW v2 REST handlers mirroring docs/OPENAPI.yaml under /api/v1.
 * Used for tests and optional network-level simulated mode.
 */
export const mswHandlers = [
  http.get("/api/v1/careers", () => {
    return HttpResponse.json({
      data: SEED_CAREERS,
      meta: { requestId: "msw-careers-001" },
    });
  }),

  http.get("/api/v1/skills", () => {
    return HttpResponse.json({
      data: SKILL_TAXONOMY,
      meta: { requestId: "msw-skills-001" },
    });
  }),

  http.get("/api/v1/opportunities", ({ request }) => {
    const url = new URL(request.url);
    const search = (url.searchParams.get("q") || "").toLowerCase();
    const workMode = url.searchParams.get("workMode") || "all";
    const type = url.searchParams.get("type") || "all";
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const pageSize = Math.max(1, Math.min(20, Number(url.searchParams.get("pageSize") || 4)));

    const filtered = SEED_OPPORTUNITIES.filter((opp) => {
      const matchesSearch =
        !search ||
        opp.title.toLowerCase().includes(search) ||
        opp.company.toLowerCase().includes(search) ||
        opp.location.toLowerCase().includes(search);
      const matchesMode = workMode === "all" || opp.workMode === workMode;
      const matchesType = type === "all" || opp.opportunityType === type;
      return matchesSearch && matchesMode && matchesType;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;

    return HttpResponse.json({
      items: filtered.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      totalPages,
      source: "simulated",
    });
  }),

  http.get("/api/v1/notifications", () => {
    return HttpResponse.json({
      data: SEED_NOTIFICATIONS,
      meta: { requestId: "msw-notif-001" },
    });
  }),
];
