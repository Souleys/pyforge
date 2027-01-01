"use client";

import { useEffect, useState } from "react";
import ExercisePanel, { type SubmitOutcome, type SubmitPayload } from "./exercise-panel";
import type { PublicExercise } from "@/lib/public-content";
import { PageLoader } from "./ui";

export default function SideChallenge({
  sideId,
  title,
  relatedLesson,
  submit,
  onPassed,
}: {
  sideId: string;
  title: string;
  relatedLesson: string;
  submit: (payload: SubmitPayload) => Promise<SubmitOutcome>;
  onPassed: () => void;
}) {
  const [exercise, setExercise] = useState<PublicExercise | null>(null);
  useEffect(() => {
    fetch(`/api/content/side/${encodeURIComponent(sideId)}`)
      .then((r) => r.json())
      .then((data) => setExercise(data.side?.challenge ?? null))
      .catch(() => setExercise(null));
  }, [sideId]);
  if (!exercise) return <PageLoader label="Loading challenge…" />;
  return (
    <ExercisePanel
      storageKey={`pf:side:${sideId}`}
      exercise={exercise}
      solutionTarget={{ scope: "side", sideId }}
      title={`Side quest: ${title}`}
      tutorKey={{ sideId, lessonId: relatedLesson, title }}
      submit={submit}
      onPassed={onPassed}
    />
  );
}
