export default function NoticeCard({ title, message, createdAt, pinned, category, onDelete }) {
  return (
    <article className="notice">
      <h2>{pinned && "📌 "}{title}</h2>
      {category && <span className={"label " + category}>{category}</span>}
      <p>{message}</p>
      <small>{new Date(createdAt).toLocaleDateString()}</small>
      {onDelete && (
        <div>
          <button onClick={onDelete} className="danger">Delete</button>
        </div>
      )}
    </article>
  );
}
