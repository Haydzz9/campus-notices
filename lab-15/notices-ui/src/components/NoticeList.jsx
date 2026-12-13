import NoticeCard from "./NoticeCard";
import EmptyState from "./EmptyState";

export default function NoticeList({ notices, categories, onDelete, onSave }) {
  if (notices.length === 0) return <EmptyState />;
  return (
    <section>
      {notices.map((n) => (
        <NoticeCard key={n.id} {...n} categories={categories} onDelete={onDelete} onSave={onSave} />
      ))}
    </section>
  );
}
