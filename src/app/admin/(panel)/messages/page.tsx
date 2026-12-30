import { DeleteButton } from "@/components/admin/delete-button";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { setRead } from "../../actions";

export default async function MessagesPage() {
  await requireAdmin();
  const messages = await db.message.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-3xl">Inbox</h1>
      {messages.length === 0 && <p className="text-muted">No messages yet. They arrive here from the contact form.</p>}
      <ul className="grid gap-4">
        {messages.map((m) => (
          <li key={m.id} className={`border p-5 ${m.read ? "border-line" : "border-ink"}`}>
            <div className="flex flex-wrap justify-between gap-x-4"><h2 className="text-lg">{m.subject}</h2><span className="text-sm text-muted">{m.read ? "Read" : "Unread"}, {formatDate(m.createdAt)}</span></div>
            <p className="mt-1 text-sm">{m.name}, <a className="link" href={`mailto:${m.email}`}>{m.email}</a></p>
            <p className="mt-4 whitespace-pre-wrap">{m.body}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <form action={setRead.bind(null, m.id, !m.read)}><button className="btn-line">{m.read ? "Mark as unread" : "Mark as read"}</button></form>
              <DeleteButton kind="message" id={m.id} name={`message from ${m.name}`} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
