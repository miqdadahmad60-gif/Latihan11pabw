// SESUAIKAN file ini dengan REST API SiPustaka (Modul 11) kamu.
// Nama di sebelah kiri "name" harus sama dengan nama field di Form Request Laravel.
export const BOOK_FIELDS = [
  { name: "title", label: "Judul", type: "text" },
  { name: "author", label: "Penulis", type: "text" },
  { name: "publisher", label: "Penerbit", type: "text" },
  { name: "year", label: "Tahun Terbit", type: "number" },
  { name: "stock", label: "Stok", type: "number" },
];

// Nama field file sampul: $request->file('cover')
export const COVER_FIELD = "cover";

export const LOAN = {
  bookId: "book_id",
  loanDate: "loan_date",
  dueDate: "return_date",
  status: "status",
  returned: "Dikembalikan",
};
