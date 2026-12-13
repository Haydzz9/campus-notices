import NoticeCard from "./NoticeCard";
import EmptyState from "./EmptyState";

export default function NoticeList({ notices, categories, onDelete, onSave, canEdit, canDelete, session, commentsVersion }) {
  if (notices.length === 0) return <EmptyState />;
  return (
    <section>
      {notices.map((n) => (
        <NoticeCard key={n.id + "-" + commentsVersion} {...n} categories={categories} onDelete={onDelete} onSave={onSave} canEdit={canEdit} canDelete={canDelete} session={session} />
      ))}
    </section>
  );
}
