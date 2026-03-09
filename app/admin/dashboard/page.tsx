import { getMasterConfig } from '@/lib/config';
import { scanVideoFolders } from '@/lib/videoScanner';
import { readMetadata } from '@/lib/metadata';
import { AdminMetadataForm } from '@/components/AdminMetadataForm';

export const dynamic = 'force-dynamic';

export default function AdminDashboardPage() {
  const config = getMasterConfig();
  const scanned = scanVideoFolders(config.videoFolders);
  const rawMetadata = readMetadata();

  // Transform tags arrays to comma-separated strings for the form
  const formMetadata = Object.fromEntries(
    Object.entries(rawMetadata).map(([key, val]) => [
      key,
      {
        title: val.title ?? '',
        description: val.description ?? '',
        tags: (val.tags ?? []).join(', '),
        thumbnail: val.thumbnail ?? '',
      },
    ])
  );

  const videos = scanned.map((v) => ({
    videoId: v.videoId,
    fileName: v.fileName,
    folder: v.folder,
  }));

  return (
    <main className="min-h-screen bg-black">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <AdminMetadataForm initialMetadata={formMetadata} videos={videos} />
      </div>
    </main>
  );
}
