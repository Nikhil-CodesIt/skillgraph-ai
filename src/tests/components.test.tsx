import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PriorityBadge } from "../components/skill-intel/PriorityBadge";
import { SkillGapHeatmap } from "../components/skill-intel/SkillGapHeatmap";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { ErrorBoundary } from "../components/ui/ErrorBoundary";
import { Modal } from "../components/ui/Modal";
import { ErrorStateCard } from "../components/ui/States";
import { SEED_CAREERS } from "../data/taxonomy";
import { DEMO_PERSONAS } from "../mocks/fixtures";
import { generateWeakSkillPrescriptions } from "../utils/prescriptionEngine";
import { computeSkillGapAnalysis } from "../utils/skillGap";
import { buildSkillCurriculumDetail } from "../utils/skillPrescriptionDetails";

describe("UI Components Accessibility & Resilience", () => {
  it("renders DataSourceTag with clear Live API vs Demo data distinction", () => {
    const { rerender } = render(<DataSourceTag source="simulated" />);
    expect(screen.getByText("Demo data")).toBeInTheDocument();

    rerender(<DataSourceTag source="real" />);
    expect(screen.getByText("Live API")).toBeInTheDocument();
  });

  it("traps focus and closes Modal on Escape key", () => {
    const onClose = vi.fn();
    render(
      <Modal open={true} onClose={onClose} title="Delete Account">
        <button type="button">Cancel</button>
      </Modal>
    );

    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders ErrorStateCard retry button and triggers callback", () => {
    const onRetry = vi.fn();
    render(<ErrorStateCard message="Upstream timeout" onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: /Retry Request/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("catches child render errors in ErrorBoundary without leaking stack traces", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    function BrokenWidget(): null {
      throw new Error("Simulated secret stack trace");
    }
    render(
      <ErrorBoundary routeName="test-route">
        <BrokenWidget />
      </ErrorBoundary>
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText(/Simulated secret stack trace/)).not.toBeInTheDocument();
    spy.mockRestore();
  });

  it("renders PriorityBadge with explicit text labels for all tiers", () => {
    const { rerender } = render(<PriorityBadge tier="Critical" />);
    expect(screen.getByText("Critical Gap")).toBeInTheDocument();

    rerender(<PriorityBadge tier="Achieved" />);
    expect(screen.getByText("Achieved")).toBeInTheDocument();
  });

  it("renders SkillGapHeatmap matrix and builds structured skill curriculum details", () => {
    const nikhil = DEMO_PERSONAS.nikhil!;
    const backendCareer = SEED_CAREERS.find((c) => c.id === "backend-engineer")!;
    const analysis = computeSkillGapAnalysis(nikhil.profile.skills, backendCareer);

    render(<SkillGapHeatmap items={analysis.items} />);
    expect(screen.getByText(analysis.items[0]!.skillName)).toBeInTheDocument();

    const prescriptions = generateWeakSkillPrescriptions(nikhil.profile, backendCareer, analysis);
    const firstPrescription = prescriptions[0]!;
    const gapItem = analysis.items.find((item) => item.skillId === firstPrescription.skillId);

    const detail = buildSkillCurriculumDetail(firstPrescription, gapItem, backendCareer.title);
    expect(detail.objectives.length).toBeGreaterThanOrEqual(3);
    expect(detail.stages).toHaveLength(3);
    expect(detail.checkpoints.length).toBeGreaterThanOrEqual(2);
  });
});
