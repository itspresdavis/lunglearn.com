import { HomeResumeAction } from "@/components/learning/home-resume-action";
import { courses, lessons } from "@/content/curriculum";
import { publicQuestions } from "@/content/questions";
import { topicContexts } from "@/content/topic-paths";
import { isPubliclyReadableItem } from "@/lib/editorial";

const readableLessons = lessons.filter(isPubliclyReadableItem);
const catalog = {
  courses: courses.map(({ slug, title }) => ({
    slug,
    title,
    lessons: readableLessons
      .filter((lesson) => lesson.course === slug)
      .map(({ slug, title }) => ({ slug, title })),
  })),
  topics: topicContexts,
  questions: publicQuestions().map(({ id, topic }) => ({ id, topic })),
};

export function HomeResumeLink() {
  return <HomeResumeAction catalog={catalog} />;
}
