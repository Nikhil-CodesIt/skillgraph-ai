import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useAppStore } from "../app/store";
import {
  careerService,
  notificationsService,
  roadmapService,
  skillGapService,
  studentProfileService,
} from "../services";
import type { StudentProfile } from "../types/domain";
import {
  applyDynamicRegenerationBoosts,
  buildLearningDoctorDiagnosis,
  generateLearningStages,
  generateWeakSkillPrescriptions,
  recommendPracticeProblems,
  recommendProjects,
} from "../utils/prescriptionEngine";

export function useCareersQuery() {
  return useQuery({
    queryKey: ["careers"],
    queryFn: async () => {
      const res = await careerService.listCareers();
      if (!res.ok) throw new Error(res.error.message);
      return res.value;
    },
  });
}

export function useSkillsQuery() {
  return useQuery({
    queryKey: ["skills"],
    queryFn: async () => {
      const res = await careerService.listSkills();
      if (!res.ok) throw new Error(res.error.message);
      return res.value;
    },
  });
}

export function useStudentProfileQuery(userId: string | undefined) {
  return useQuery({
    queryKey: ["profile", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      if (!userId) throw new Error("Missing user ID");
      const res = await studentProfileService.getProfile(userId);
      if (!res.ok) throw new Error(res.error.message);
      return res.value;
    },
  });
}

export function useUpdateProfileMutation() {
  const qc = useQueryClient();
  const pushToast = useAppStore((s) => s.pushToast);

  return useMutation({
    mutationFn: async (nextProfile: StudentProfile) => {
      const res = await studentProfileService.updateProfile(nextProfile);
      if (!res.ok) throw new Error(res.error.message);
      return res.value;
    },
    onMutate: async (nextProfile) => {
      await qc.cancelQueries({ queryKey: ["profile", nextProfile.userId] });
      const previous = qc.getQueryData<StudentProfile>(["profile", nextProfile.userId]);
      qc.setQueryData(["profile", nextProfile.userId], nextProfile);
      return { previous };
    },
    onError: (_err, nextProfile, context) => {
      if (context?.previous) {
        qc.setQueryData(["profile", nextProfile.userId], context.previous);
      }
      pushToast({
        title: "Save failed",
        description: "Reverted profile changes. Please try again.",
        variant: "error",
      });
    },
    onSuccess: (updated) => {
      qc.setQueryData(["profile", updated.userId], updated);
    },
  });
}

export function useNotificationsQuery() {
  const setNotifications = useAppStore((s) => s.setNotifications);
  const existing = useAppStore((s) => s.notifications);

  const query = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await notificationsService.listNotifications();
      if (!res.ok) throw new Error(res.error.message);
      return res.value;
    },
  });

  useEffect(() => {
    if (query.data && existing.length === 0) {
      setNotifications(query.data);
    }
  }, [query.data, existing.length, setNotifications]);

  return query;
}

export function useWorkspaceAnalysis() {
  const currentUser = useAppStore((s) => s.currentUser);
  const roadmapStatuses = useAppStore((s) => s.roadmapStatuses);
  const solvedProblemIds = useAppStore((s) => s.solvedProblemIds);
  const completedProjectIds = useAppStore((s) => s.completedProjectIds);
  const uploadedCertificates = useAppStore((s) => s.uploadedCertificates);

  const careersQuery = useCareersQuery();
  const skillsQuery = useSkillsQuery();
  const profileQuery = useStudentProfileQuery(currentUser?.id);

  const activeCareer = useMemo(() => {
    const careers = careersQuery.data ?? [];
    const targetId = profileQuery.data?.targetCareerId;
    return careers.find((c) => c.id === targetId) ?? careers[0] ?? null;
  }, [careersQuery.data, profileQuery.data?.targetCareerId]);

  const { effectiveProfile, boostCount } = useMemo(() => {
    if (!profileQuery.data) {
      return { effectiveProfile: null, boostCount: 0 };
    }
    return applyDynamicRegenerationBoosts(
      profileQuery.data,
      solvedProblemIds,
      completedProjectIds,
      uploadedCertificates,
      roadmapStatuses
    );
  }, [
    profileQuery.data,
    solvedProblemIds,
    completedProjectIds,
    uploadedCertificates,
    roadmapStatuses,
  ]);

  const skillGapResult = useMemo(() => {
    if (!effectiveProfile || !activeCareer) return null;
    const res = skillGapService.analyze(effectiveProfile, activeCareer);
    return res.ok ? res.value : null;
  }, [effectiveProfile, activeCareer]);

  const roadmapQuery = useQuery({
    queryKey: [
      "roadmap",
      activeCareer?.id,
      skillGapResult?.matchPercentage,
      roadmapStatuses,
      boostCount,
    ],
    enabled: Boolean(skillGapResult),
    queryFn: async () => {
      if (!skillGapResult) throw new Error("Missing skill gap analysis");
      const res = await roadmapService.generateRoadmap(skillGapResult, roadmapStatuses);
      if (!res.ok) throw new Error(res.error.message);
      return res.value;
    },
  });

  const prescriptions = useMemo(() => {
    if (!effectiveProfile || !activeCareer || !skillGapResult) return [];
    return generateWeakSkillPrescriptions(effectiveProfile, activeCareer, skillGapResult);
  }, [effectiveProfile, activeCareer, skillGapResult]);

  const learningStages = useMemo(() => {
    if (!activeCareer || !skillGapResult) return [];
    return generateLearningStages(activeCareer, skillGapResult);
  }, [activeCareer, skillGapResult]);

  const learningDoctor = useMemo(() => {
    if (!effectiveProfile || !activeCareer || !skillGapResult) return null;
    return buildLearningDoctorDiagnosis(
      effectiveProfile,
      activeCareer,
      skillGapResult,
      prescriptions
    );
  }, [effectiveProfile, activeCareer, skillGapResult, prescriptions]);

  const practiceProblems = useMemo(() => {
    const weakIds = skillGapResult?.rankedGaps.map((g) => g.skillId) ?? [];
    return recommendPracticeProblems(weakIds, solvedProblemIds);
  }, [skillGapResult, solvedProblemIds]);

  const projectRecommendations = useMemo(() => {
    if (!activeCareer || !skillGapResult) return [];
    return recommendProjects(activeCareer, skillGapResult, completedProjectIds);
  }, [activeCareer, skillGapResult, completedProjectIds]);

  return {
    currentUser,
    careers: careersQuery.data ?? [],
    skills: skillsQuery.data ?? [],
    baseProfile: profileQuery.data ?? null,
    profile: effectiveProfile,
    boostCount,
    activeCareer,
    skillGapResult,
    roadmap: roadmapQuery.data ?? null,
    prescriptions,
    learningStages,
    learningDoctor,
    practiceProblems,
    projectRecommendations,
    isLoading: careersQuery.isLoading || skillsQuery.isLoading || profileQuery.isLoading,
    isError: careersQuery.isError || skillsQuery.isError || profileQuery.isError,
    errorMessage:
      (careersQuery.error as Error | null)?.message ||
      (profileQuery.error as Error | null)?.message ||
      "Failed to load workspace data.",
    refetchAll: () => {
      void careersQuery.refetch();
      void skillsQuery.refetch();
      void profileQuery.refetch();
    },
  };
}
