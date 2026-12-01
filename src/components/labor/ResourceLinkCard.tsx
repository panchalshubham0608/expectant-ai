import { BookOpen, ExternalLink, PlaySquare } from 'lucide-react';
import { getSafeResourceUrl, type CuratedResource } from '../../models/laborDelivery';

interface ResourceLinkCardProps {
  resource: CuratedResource;
}

export default function ResourceLinkCard({ resource }: ResourceLinkCardProps) {
  const safeUrl = getSafeResourceUrl(resource.url);
  if (!safeUrl) return null;

  const isVideo = resource.kind === 'video-search';

  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-3.5 rounded-2xl bg-white p-4 shadow-xs ring-1 ring-gray-200/80 transition hover:bg-gray-50/70 hover:ring-gray-300"
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          isVideo ? 'bg-rose-50 text-rose-600' : 'bg-sky-50 text-sky-700'
        }`}
      >
        {isVideo ? <PlaySquare size={19} /> : <BookOpen size={19} />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              isVideo ? 'bg-rose-50 text-rose-700' : 'bg-sky-50 text-sky-700'
            }`}
          >
            {resource.formatLabel}
          </span>
          <span className="text-[11px] font-medium text-gray-400">{resource.source}</span>
        </div>
        <p className="mt-1 text-sm font-bold text-gray-900 group-hover:text-emerald-700">
          {resource.title}
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-gray-500">{resource.description}</p>
      </div>
      <ExternalLink
        size={15}
        className="mt-1 shrink-0 text-gray-400 transition group-hover:text-emerald-600"
      />
    </a>
  );
}
