import { useState } from "react";
import { coverUrl } from "../api/client";

export default function BookCover({ book, className = "" }) {
  const [failed, setFailed] = useState(false);
  const style = `rounded-lg bg-gray-100 ${className}`;

  if (failed) {
    return <div className={`${style} flex items-center justify-center text-sm text-gray-500`}>Tanpa sampul</div>;
  }
  return (
    <img
      src={coverUrl(book.id, book.updated_at)}
      alt={`Sampul ${book.title}`}
      className={`${style} object-contain`}
      onError={() => setFailed(true)}
    />
  );
}
