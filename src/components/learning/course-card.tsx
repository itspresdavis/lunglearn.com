import Link from "next/link";
import { lessonsIn, type Course } from "@/content/curriculum";
import { Icon, type IconName } from "@/components/ui/icon";

const presentation: Record<
  string,
  { title: string; description: string; icon: IconName; color: string }
> = {
  foundations: {
    title: "Foundations",
    description: "Start with the language of respiratory care.",
    icon: "book",
    color: "mint",
  },
  cardiopulmonary: {
    title: "Anatomy & physiology",
    description: "Understand the structures behind every breath.",
    icon: "lungs",
    color: "peach",
  },
  "gases-and-ventilation": {
    title: "Gases & ventilation",
    description: "Connect the fundamentals of gas exchange.",
    icon: "pulse",
    color: "blue",
  },
};
export function CourseCard({ course }: { course: Course }) {
  const item = presentation[course.slug] ?? {
    title: course.title,
    description: course.summary,
    icon: "book" as const,
    color: "mint",
  };
  const lessons = lessonsIn(course.slug);
  return (
    <Link
      href={`/academy#${course.slug}`}
      className={`course-tile ${item.color}`}
    >
      <div>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <span>
          {lessons.length} lessons
          <Icon name="arrow" size={17} />
        </span>
      </div>
      <Icon name={item.icon} size={72} className="course-symbol" />
    </Link>
  );
}
