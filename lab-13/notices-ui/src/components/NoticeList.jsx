import NoticeCard from "./NoticeCard";
import EmptyState from "./EmptyState";

export default function NoticeList({ notices, onDelete }) {
  if (notices.length === 0) return <EmptyState />;
  return (
    <section>
      {notices.map((n) => (
        <NoticeCard key={n.id} {...n} onDelete={() => onDelete(n.id)} />
      ))}
    </section>
  );
}
