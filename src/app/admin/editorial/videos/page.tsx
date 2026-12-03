import Link from "next/link";
import { notFound } from "next/navigation";
import { educationalVideoCandidates } from "@/content/educational-video-candidates";
import { currentSession } from "@/lib/session";
import { youtubeWatchUrl, youtubeChannelUrl } from "@/lib/video-catalog";

export default async function VideoReviewQueue() {
  const session = await currentSession();
  if (!session || !["admin", "editor", "reviewer"].includes(session.user.role))
    notFound();

  return (
    <div>
      <Link href="/admin/editorial">Editorial review queue</Link>
      <h1>Educational video review</h1>
      <p>
        {educationalVideoCandidates.length} discovery records. Confirm the
        original upload and playback, then document a full viewing and qualified
        review before adding a public record.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Video and creator</th>
              <th scope="col">Purpose</th>
              <th scope="col">Review stage</th>
              <th scope="col">Review notes</th>
            </tr>
          </thead>
          <tbody>
            {educationalVideoCandidates.map((item) => {
              const watch = youtubeWatchUrl(item.youtubeId);
              const channel = item.channelId
                ? youtubeChannelUrl(item.channelId)
                : null;
              return (
                <tr key={item.youtubeId}>
                  <th scope="row">
                    {watch ? <a href={watch}>{item.title}</a> : item.title}
                    <br />
                    {channel ? (
                      <a href={channel}>{item.creator}</a>
                    ) : (
                      item.creator
                    )}
                    <br />
                    {item.uploadDate}
                    {item.publisherPage && (
                      <>
                        {" "}
                        · <a href={item.publisherPage}>Publisher page</a>
                      </>
                    )}
                  </th>
                  <td>
                    {item.topic}
                    <br />
                    {item.audience}
                  </td>
                  <td>
                    {item.state.replaceAll("-", " ")} · {item.discoveredOn}
                    <br />
                    Captions {item.captions} · Embedding{" "}
                    {item.embedAvailability}
                  </td>
                  <td>{item.notes}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
