"use client";

import { useEffect, useRef, useState } from "react";
import {
  Beam,
  Formatter,
  Renderer,
  Stave,
  StaveNote,
  Tuplet,
  Voice,
} from "vexflow";
import type { RhythmPattern } from "@/features/practice/rhythmFlow";

type RhythmNotationProps = {
  bars: number;
  bpm: number;
  isActive: boolean;
  pattern: RhythmPattern;
  position: number;
};

type NoteMapping = {
  element: SVGElement | null;
  stem: SVGElement | null;
  eventId: string;
  onset: number;
  duration: number;
  x: number;
  y: number;
};

const getEventId = (
  pattern: RhythmPattern,
  event: RhythmPattern["events"][number],
) => `${pattern.id}-event-${event.kind}-${event.beat}-${event.duration}`;

const durationForEvent = (beat: number, duration: number) => {
  if (Math.abs(duration - 1) < 0.08) return "q";
  if (Math.abs(duration - 0.5) < 0.08) return "8";
  if (Math.abs(duration - 0.25) < 0.08) return "16";
  if (
    Math.abs((beat % 1) - 1 / 3) < 0.08 ||
    Math.abs((beat % 1) - 2 / 3) < 0.08
  )
    return "8";
  return "q";
};

export default function RhythmNotation({
  bars,
  bpm,
  isActive,
  pattern,
  position,
}: RhythmNotationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mappingRef = useRef<NoteMapping[]>([]);
  const activeEventRef = useRef<string | null>(null);
  const [themeRevision, setThemeRevision] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() =>
      setThemeRevision((value) => value + 1),
    );
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (themeRevision < 0) return;
    const container = containerRef.current;
    if (!container) return;
    container.replaceChildren();
    const width = Math.max(220, Math.min(980, container.clientWidth || 760));
    const renderer = new Renderer(container, Renderer.Backends.SVG);
    renderer.resize(width, 150);
    const context = renderer.getContext();
    const foreground =
      getComputedStyle(container)
        .getPropertyValue("--color-text-strong")
        .trim() || "currentColor";
    const stave = new Stave(12, 28, width - 24);
    stave
      .addClef("percussion")
      .addTimeSignature(`${pattern.beatsPerMeasure}/4`)
      .setStyle({ fillStyle: foreground, strokeStyle: foreground })
      .setContext(context)
      .draw();
    const notes = pattern.events.map(
      (event) =>
        new StaveNote({
          keys: ["b/4"],
          duration:
            event.kind === "rest"
              ? `${durationForEvent(event.beat, event.duration)}r`
              : durationForEvent(event.beat, event.duration),
          autoStem: true,
        }),
    );
    const beams = Beam.generateBeams(notes);
    const voice = new Voice({
      numBeats: pattern.beatsPerMeasure,
      beatValue: 4,
    }).setMode(Voice.Mode.SOFT);
    voice.addTickables(notes);
    new Formatter().joinVoices([voice]).format([voice], width - 72);
    notes.forEach((note) => {
      note.setStave(stave);
    });
    notes.forEach((note) => {
      note.setStyle({
        fillStyle: foreground,
        strokeStyle: foreground,
      });
    });
    notes.forEach((note) => {
      note.setContext(context);
    });
    notes.forEach((note) => {
      note.draw();
    });
    beams.forEach((beam) => {
      beam.setStyle({ fillStyle: foreground, strokeStyle: foreground });
      beam.setContext(context).draw();
    });
    const tripletNotes = notes.filter(
      (_, index) =>
        Math.abs((pattern.events[index]?.beat % 1) - 1 / 3) < 0.08 ||
        Math.abs((pattern.events[index]?.beat % 1) - 2 / 3) < 0.08,
    );
    if (tripletNotes.length >= 3)
      new Tuplet(tripletNotes.slice(0, 3)).setContext(context).draw();
    // VexFlow emits independent leaf paths for noteheads, stems, beams, flags,
    // rests, modifiers, and staff lines. Paint those actual SVG elements after
    // every draw call; group/context styles do not reliably cascade to them.
    const paint = (selector: string, color: string) => {
      container.querySelectorAll<SVGElement>(selector).forEach((element) => {
        element.style.setProperty("fill", color, "important");
        element.style.setProperty("stroke", color, "important");
      });
    };
    const staffLineColor =
      getComputedStyle(container)
        .getPropertyValue("--color-text-muted")
        .trim() || foreground;
    const subtleStaffLineColor = `color-mix(in srgb, ${staffLineColor} 42%, transparent)`;
    paint(
      ".vf-stem, .vf-beam, .vf-flag, .vf-rest, .vf-timesignature, .vf-clef",
      foreground,
    );
    container
      .querySelectorAll<SVGElement>(".vf-stave line, .vf-stave path")
      .forEach((element) => {
        let box: DOMRect;
        try {
          box = element.getBoundingClientRect();
        } catch {
          return;
        }
        if (box.width <= box.height * 4) return;
        element.style.setProperty("fill", subtleStaffLineColor, "important");
        element.style.setProperty("stroke", subtleStaffLineColor, "important");
      });
    notes.forEach((note) => {
      const notehead = note
        .getSVGElement()
        ?.querySelector<SVGElement>(".vf-notehead");
      if (notehead) {
        notehead.style.setProperty("fill", foreground, "important");
        notehead.style.setProperty("stroke", foreground, "important");
      }
    });
    mappingRef.current = notes.map((note, index) => {
      const group = note.getSVGElement() ?? null;
      const notehead =
        group?.querySelector<SVGElement>(".vf-notehead") ?? group;
      return {
        element: notehead,
        stem: group?.querySelector<SVGElement>(".vf-stem") ?? null,
        eventId: getEventId(pattern, pattern.events[index]),
        onset: (pattern.events[index]?.beat ?? 0) * (60 / bpm),
        duration: (pattern.events[index]?.duration ?? 0) * (60 / bpm),
        x: note.getAbsoluteX(),
        y: note.getYs()[0] ?? 100,
      };
    });
    mappingRef.current.forEach((item, index) => {
      item.element?.classList.toggle(
        "is-rest-event",
        pattern.events[index]?.kind === "rest",
      );
    });
  }, [bpm, pattern, themeRevision]);

  useEffect(() => {
    const mapping = mappingRef.current;
    if (mapping.length === 0) return;
    const measureSeconds = pattern.beatsPerMeasure * (60 / bpm);
    const elapsed = (position * measureSeconds * bars) % measureSeconds;
    const foreground =
      getComputedStyle(containerRef.current as HTMLDivElement)
        .getPropertyValue("--color-text-strong")
        .trim() || "currentColor";
    const accent =
      getComputedStyle(containerRef.current as HTMLDivElement)
        .getPropertyValue("--semantic-practice-accent")
        .trim() || "#22d3ee";
    mapping.forEach((item) => {
      const active =
        isActive &&
        elapsed >= item.onset &&
        elapsed < item.onset + item.duration;
      const completed = isActive && elapsed >= item.onset + item.duration;
      item.element?.classList.toggle("is-active", active);
      item.element?.classList.toggle("is-completed", completed && !active);
      item.stem?.classList.toggle("is-active", active);
      item.stem?.classList.toggle("is-completed", completed && !active);
      const color = active ? accent : foreground;
      item.element?.style.setProperty("fill", color, "important");
      item.element?.style.setProperty("stroke", color, "important");
      item.stem?.style.setProperty("stroke", color, "important");
    });
    const active = isActive
      ? mapping.find(
          (item) =>
            elapsed >= item.onset && elapsed < item.onset + item.duration,
        )
      : undefined;
    activeEventRef.current = active?.eventId ?? null;
  }, [bars, bpm, isActive, pattern.beatsPerMeasure, position]);

  return (
    <div
      aria-label={`Engraved rhythm notation for ${pattern.title}`}
      className="rhythmFlow__engraved"
      ref={containerRef}
      role="img"
    />
  );
}
