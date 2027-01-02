import { initials } from "@/lib/text";
import { roleLabels } from "@/modules/auth/roles";
import { describeEvent, formatDateTime } from "../format";
import type { HistoryEntry, TicketComment, TicketDetail } from "../types";

type Item =
  | { kind: "comment"; key: string; at: string; comment: TicketComment }
  | { kind: "event"; key: string; at: string; entry: HistoryEntry };

export function TicketTimeline({ ticket }: { ticket: TicketDetail }) {
  const items: Item[] = [
    ...ticket.comments.map(
      (comment): Item => ({ kind: "comment", key: `c-${comment.id}`, at: comment.createdAt, comment }),
    ),
    ...ticket.history.map(
      (entry, index): Item => ({ kind: "event", key: `h-${index}`, at: entry.createdAt, entry }),
    ),
  ].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());

  return (
    <ol className="space-y-4">
      {items.map((item) =>
        item.kind === "event" ? (
          <li key={item.key} className="flex items-start gap-3 text-[13px]">
            <span className="flex w-8 shrink-0 justify-center pt-1.5">
              <span className="size-2 rounded-full bg-slate-300" />
            </span>
            <span className="flex-1 text-slate-600">
              {describeEvent(item.entry)}
              <span className="text-slate-400"> · {item.entry.actor}</span>
            </span>
            <time className="shrink-0 text-xs text-slate-400">{formatDateTime(item.at)}</time>
          </li>
        ) : (
          <li key={item.key} className="flex items-start gap-3">
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                item.comment.authorRole === "COLLABORATOR" || item.comment.authorRole === "ADMIN"
                  ? "bg-slate-200 text-slate-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {initials(item.comment.author)}
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-[13px]">
                <span className="font-semibold text-slate-900">{item.comment.author}</span>
                <span className="text-xs text-slate-400">
                  {" "}
                  {roleLabels[item.comment.authorRole]} · {formatDateTime(item.at)}
                </span>
              </p>
              <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
                {item.comment.text}
              </p>
            </div>
          </li>
        ),
      )}
    </ol>
  );
}