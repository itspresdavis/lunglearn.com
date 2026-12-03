import { getLesson } from "@/content/curriculum";
import { educationalVideos } from "@/content/educational-videos";
import {
  publicVideosForLesson,
  validVideoPlacement,
  videoLease,
} from "@/lib/video-catalog";

export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const placement = {
    videoId: params.get("videoId") ?? "",
    lessonId: params.get("lessonId") ?? "",
    blockId: params.get("blockId") ?? "",
  };
  if (!validVideoPlacement(placement))
    return new Response(null, { status: 404, headers });

  const [course, slug] = placement.lessonId.split("/");
  const lesson = getLesson(course, slug);
  const now = new Date();
  const video =
    lesson && lesson.blocks.some(({ id }) => id === placement.blockId)
      ? publicVideosForLesson(educationalVideos, lesson, now).find(
          (record) =>
            record.id === placement.videoId &&
            record.lessonPlacements.some(
              ({ lessonId, afterBlockId }) =>
                lessonId === placement.lessonId &&
                afterBlockId === placement.blockId,
            ),
        )
      : undefined;
  const lease = video
    ? videoLease(video, now, lesson?.editorial.reviewDueOn)
    : null;
  return lease
    ? Response.json(lease, { headers })
    : new Response(null, { status: 404, headers });
}
