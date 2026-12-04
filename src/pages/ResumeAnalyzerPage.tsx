import { AlertTriangle, FileUp, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { useAppStore } from "../app/store";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { ErrorStateCard } from "../components/ui/States";
import { useUpdateProfileMutation, useWorkspaceAnalysis } from "../hooks/useActiveWorkspace";
import { DEMO_PERSONAS } from "../mocks/fixtures";
import { resumeService } from "../services";
import { t } from "../utils/i18n";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXT = [".txt", ".md", ".pdf", ".docx"];

export default function ResumeAnalyzerPage() {
  const locale = useAppStore((s) => s.locale);
  const currentUser = useAppStore((s) => s.currentUser);
  const latestAnalysis = useAppStore((s) => s.latestResumeAnalysis);
  const setLatestAnalysis = useAppStore((s) => s.setLatestResumeAnalysis);
  const pushToast = useAppStore((s) => s.pushToast);

  const { profile, activeCareer } = useWorkspaceAnalysis();
  const updateProfile = useUpdateProfileMutation();

  const defaultSample =
    Object.values(DEMO_PERSONAS).find((b) => b.user.id === currentUser?.id)?.sampleResumeText ||
    DEMO_PERSONAS.aarav?.sampleResumeText ||
    "";

  const [fileName, setFileName] = useState("candidate-resume.txt");
  const [mimeType, setMimeType] = useState("text/plain");
  const [fileSizeBytes, setFileSizeBytes] = useState(defaultSample.length);
  const [resumeText, setResumeText] = useState(defaultSample);
  const [consentChecked, setConsentChecked] = useState(
    Boolean(profile?.consent.aiResumeProcessingAccepted)
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadNote, setUploadNote] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setErrorMsg(null);
    setUploadNote(null);
    if (!file) return;

    const lower = file.name.toLowerCase();
    const validExt = ALLOWED_EXT.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      setErrorMsg("Unsupported file type. Upload .txt, .md, .pdf, or .docx.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg("File exceeds 5 MB upload limit.");
      return;
    }

    setFileName(file.name);
    setMimeType(file.type || "application/octet-stream");
    setFileSizeBytes(file.size);

    if (lower.endsWith(".txt") || lower.endsWith(".md")) {
      const content = await file.text();
      setResumeText(content);
    } else {
      setUploadNote(
        `Selected "${file.name}" (${Math.round(file.size / 1024)} KB). In full production, our backend PDF/DOCX parser extracts raw text after malware scanning. Paste plain text below to run live Gemini analysis right now.`
      );
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!consentChecked) {
      setErrorMsg("Explicit DPDP consent is required before sending resume text to AI.");
      return;
    }
    if (resumeText.trim().length < 40) {
      setErrorMsg("Please provide at least 40 characters of resume text.");
      return;
    }
    if (!activeCareer) {
      setErrorMsg("Select a target career first.");
      return;
    }

    if (profile && !profile.consent.aiResumeProcessingAccepted) {
      await updateProfile.mutateAsync({
        ...profile,
        consent: {
          ...profile.consent,
          aiResumeProcessingAccepted: true,
          recordedAt: new Date().toISOString(),
        },
      });
    }

    setIsAnalyzing(true);
    const res = await resumeService.analyzeResume({
      fileName,
      mimeType,
      fileSizeBytes: Math.max(resumeText.length, fileSizeBytes),
      extractedText: resumeText,
      targetCareerTitle: activeCareer.title,
      requiredSkills: activeCareer.skills.map((s) => s.skillName),
      consentRecorded: true,
    });
    setIsAnalyzing(false);

    if (!res.ok) {
      setErrorMsg(res.error.message);
      pushToast({ title: "Resume Analysis Failed", description: res.error.message, variant: "error" });
      return;
    }

    setLatestAnalysis(res.value);
    pushToast({
      title: "Resume analyzed",
      description: `Readiness score: ${res.value.atsReadinessScore}%`,
      variant: "success",
    });
  };

  return (
    <WorkspaceLayout
      title={t(locale, "resumeHeading")}
      breadcrumb={`Workspace / Phase 2 / Resume AI (${activeCareer?.title ?? "General"})`}
      primaryAction={<DataSourceTag source="real" detail="Server-side Gemini 4 Hydrogen proxy" />}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upload & Input Form */}
        <section className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6 lg:col-span-5 h-fit">
          <h2 className="font-display text-base font-bold text-[var(--sg-text)]">
            Submit Resume for Explainable Review
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--sg-text-muted)]">
            Resume text is treated as untrusted input with prompt-injection delimiters on the server.
          </p>

          <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="resume-file"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--sg-border-strong)] bg-[var(--sg-bg)] px-4 py-4 text-xs font-semibold text-[var(--sg-text)] hover:border-[var(--sg-primary)]"
              >
                <FileUp className="h-4 w-4 text-[var(--sg-primary)]" aria-hidden="true" />
                <span>Choose .txt, .md, .pdf, or .docx (max 5 MB)</span>
              </label>
              <input
                id="resume-file"
                type="file"
                accept=".txt,.md,.pdf,.docx"
                onChange={(e) => void handleFileChange(e)}
                className="sr-only"
              />
              {uploadNote ? (
                <p className="mt-2 rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 p-2.5 text-xs text-[var(--sg-text-secondary)]">
                  {uploadNote}
                </p>
              ) : null}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="resume-text" className="text-xs font-semibold text-[var(--sg-text)]">
                  Resume Text Payload
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResumeText(defaultSample);
                    setFileName("sample-student-resume.txt");
                  }}
                  className="text-xs font-medium text-[var(--sg-primary)] hover:underline"
                >
                  Load sample resume
                </button>
              </div>
              <textarea
                id="resume-text"
                rows={10}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-3 font-mono text-xs leading-relaxed text-[var(--sg-text)]"
                placeholder="Paste your resume text here..."
              />
            </div>

            <label className="flex items-start gap-2.5 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] p-3 text-xs text-[var(--sg-text-secondary)]">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4"
              />
              <span>
                <strong className="text-[var(--sg-text)]">Explicit Consent:</strong> I consent to sending this resume text to the SkillGraph backend Gemini API for structured career analysis.
              </span>
            </label>

            {errorMsg ? <ErrorStateCard title="Analysis Blocked" message={errorMsg} /> : null}

            <button
              type="submit"
              disabled={isAnalyzing}
              className="w-full rounded-lg bg-[var(--sg-primary)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--sg-primary-hover)] disabled:opacity-60"
            >
              {isAnalyzing ? "Analyzing with Gemini..." : "Analyze Against Target Career"}
            </button>
          </form>
        </section>

        {/* Analysis Output */}
        <section className="space-y-4 lg:col-span-7">
          {!latestAnalysis ? (
            <div className="rounded-xl border border-dashed border-[var(--sg-border-strong)] bg-[var(--sg-surface)] p-10 text-center">
              <ShieldAlert className="mx-auto h-7 w-7 text-[var(--sg-text-muted)]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-base font-bold text-[var(--sg-text)]">
                No resume analyzed in this session yet
              </h2>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[var(--sg-text-muted)]">
                Confirm consent and submit your resume text to receive structured keyword coverage, ATS readiness, and evidence-backed edits.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Disclaimer & Header */}
              <div className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sg-border)] pb-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--sg-warning)]">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{latestAnalysis.disclaimer}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--sg-text-muted)]">
                    <span className="font-mono">{latestAnalysis.promptVersion}</span>
                    <DataSourceTag source={latestAnalysis.source} />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs text-[var(--sg-text-muted)]">File: {latestAnalysis.fileName}</p>
                    <h2 className="mt-1 font-display text-xl font-bold text-[var(--sg-text)]">
                      Resume Alignment Report
                    </h2>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-3xl font-bold tabular-nums text-[var(--sg-primary)]">
                      {latestAnalysis.atsReadinessScore}/100
                    </p>
                    <p className="text-xs text-[var(--sg-text-muted)]">Role Keyword Alignment</p>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[var(--sg-text-secondary)]">
                  {latestAnalysis.summary}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[var(--sg-border)] pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--sg-success)]">Detected Skills</p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--sg-text-secondary)]">
                      {latestAnalysis.detectedSkills.length > 0
                        ? latestAnalysis.detectedSkills.join(" · ")
                        : "None explicitly detected"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[var(--sg-danger)]">Missing Target Keywords</p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--sg-text-secondary)]">
                      {latestAnalysis.missingKeywords.length > 0
                        ? latestAnalysis.missingKeywords.join(" · ")
                        : "All core role keywords present"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Explainable Suggestions */}
              <div className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6">
                <h3 className="font-display text-base font-bold text-[var(--sg-text)]">
                  Actionable Suggestions (With Evidence &amp; Reasoning)
                </h3>
                <ul className="mt-4 divide-y divide-[var(--sg-border)]">
                  {latestAnalysis.suggestions.map((sug, idx) => (
                    <li key={idx} className="py-4 first:pt-0 last:pb-0">
                      <p className="text-xs text-[var(--sg-text-muted)]">
                        Section: {sug.section} · Priority:{" "}
                        <span className="font-semibold uppercase text-[var(--sg-primary)]">{sug.priority}</span>
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[var(--sg-text)]">
                        {sug.recommendation}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--sg-text-secondary)]">
                        <strong>Why suggested:</strong> {sug.reasoning}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[var(--sg-text-muted)]">
                        Evidence: &ldquo;{sug.evidenceSnippet}&rdquo;
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>
    </WorkspaceLayout>
  );
}
