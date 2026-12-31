"use client";

import { useParams } from "next/navigation";
import LessonPlayer from "@/components/lesson-player";

export default function LessonPage() {
  const params = useParams<{ lessonId: string }>();
  return <LessonPlayer lessonId={String(params.lessonId ?? "")} />;
}
