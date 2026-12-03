import { getLesson } from "@/content/curriculum";
import { isPubliclyReadableItem } from "@/lib/editorial";

const simulatorLessons: Record<string, { course: string; block?: string }> = {
  "ventilation-pressure-patterns": {
    course: "gases-and-ventilation",
    block: "practice",
  },
  "introduction-to-invasive-ventilation": { course: "gases-and-ventilation" },
  "mechanics-of-breathing": { course: "cardiopulmonary" },
};

/** Accept an authored lesson identifier, never a user-controlled return URL. */
export function simulatorReturnLink(value: unknown) {
  if (typeof value !== "string" || !Object.hasOwn(simulatorLessons, value))
    return undefined;
  const { course, block } = simulatorLessons[value];
  const lesson = getLesson(course, value);
  if (!isPubliclyReadableItem(lesson)) return undefined;
  return {
    href: `/academy/${course}/${value}${block ? `#${block}` : ""}`,
    label: `Return to ${lesson.title}`,
  };
}
