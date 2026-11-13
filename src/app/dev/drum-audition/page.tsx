import { notFound } from "next/navigation";
import DrumAudition from "@/components/DrumAudition/DrumAudition";

export default function DrumAuditionPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DrumAudition />;
}
