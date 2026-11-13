import type { Metadata } from "next";
import RhythmFlow from "@/components/PracticeLab/RhythmFlow";

export const metadata: Metadata = {
  title: "Rhythm Flow · Fret Journey",
  description:
    "Continuous rhythm training with curated patterns and an audio-clock timeline.",
};

export default function RhythmFlowPage() {
  return <RhythmFlow />;
}
