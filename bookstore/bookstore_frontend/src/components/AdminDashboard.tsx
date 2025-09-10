import React, { useEffect, useMemo, useRef, useState, FormEvent, ChangeEvent } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { BookDTO } from "../dtos/BookDTO";
import { API_ENDPOINTS } from "../config/api";
import { Plus, X, Edit, Trash2, BookOpen, LoaderCircle, Search, RefreshCcw } from "lucide-react";
import PaginationControls from "./Pagination";

// --- Type Definitions ---
type BookFormData = {
  title: string;
  authorId: number;
  isbn: string;
  publicationYear: number;
  priceUsd: number;
  description: string;
  coverImageUrl: string;
};

// --- Helpers & Small UI ---
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const AUTHORS_API = `${API_BASE_URL}/api/authors`;
const currentYear = new Date().getFullYear();

const Spinner: React.FC = () => (
  <div className="flex justify-center items-center p-8">
    <LoaderCircle className="w-8 h-8 text-indigo-400 animate-spin" />
  </div>
);

const FormInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>((props, ref) => (
  <input
    {...props}
    ref={ref}
    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md placeholder-slate-400 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
  />
));

function clsx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

// --- Confirm Dialog ---
function ConfirmDialog({
  title,
  body,
  confirmText = "Confirm",
  cancelText = "Cancel",
  loading = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  body?: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onCancel} />
      <div className="relative w-full max-w-sm rounded-xl bg-slate-800 p-6 shadow-lg ring-1 ring-slate-700">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        {body && <p className="mt-2 text-sm text-slate-300">{body}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-md border border-slate-600 bg-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-600"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Book Form Modal ---
interface BookFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (bookData: BookFormData) => void;
  initialData: BookDTO | null;
}

type AuthorLite = { id: number; name: string };

const BookFormModal: React.FC<BookFormModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [form, setForm] = useState<BookFormData>({
    title: "",
    isbn: "",
    priceUsd: 0,
    description: "",
    authorId: 0,
    publicationYear: currentYear,
    coverImageUrl: "",
  });

  const [authors, setAuthors] = useState<AuthorLite[]>([]);
  const [authorsLoading, setAuthorsLoading] = useState(false);

  const [errors, setErrors] = useState<Partial<Record<keyof BookFormData, string>>>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const initialRef = useRef<BookFormData | null>(null);


  // Load authors when open
  useEffect(() => {
    if (!isOpen) return;
    const fetchAuthors = async () => {
      try {
        setAuthorsLoading(true);
        const token = localStorage.getItem("token") || "";
        const res = await axios.get(AUTHORS_API, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          params: { size: 1000, page: 0 },
        });
        const list = Array.isArray(res.data) ? res.data : res.data?.content ?? [];
        setAuthors(list.map((a: any) => ({ id: a.id, name: a.name })));
        // If editing, ensure authorId is set after authors are loaded
        if (isOpen && initialData && initialData.author?.id) {
          setForm((prev) => ({ ...prev, authorId: initialData.author.id }));
        }
      } catch {
        // keep silent but leave dropdown empty
      } finally {
        setAuthorsLoading(false);
      }
    };
    fetchAuthors();
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return;
    const snapshot: BookFormData = {
      title: initialData?.title ?? "",
      isbn: initialData?.isbn ?? "",
      priceUsd: initialData?.priceUsd ?? 0,
      description: initialData?.description ?? "",
      authorId: initialData?.author?.id ?? 0,
      publicationYear: initialData?.publicationYear ?? currentYear,
      coverImageUrl: initialData?.coverImageUrl ?? "",
    };
    setForm(snapshot);
    initialRef.current = snapshot;
    setErrors({});
    setTimeout(() => nameRef.current?.focus(), 0);
  }, [initialData, isOpen]);

  const handleFormChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const numFields = new Set(["authorId", "publicationYear", "priceUsd"]);
    let processed: any = value;

    // For authorId, always set as number
    if (name === "authorId") {
      processed = Number(value);
    } else if (numFields.has(name)) {
      processed = value === "" ? 0 : Number(value);
    }
    setForm((f) => ({ ...f, [name]: processed }));
  };

  // Validation
  const validate = (f: BookFormData) => {
    const next: Partial<Record<keyof BookFormData, string>> = {};
    if (!f.title.trim() || f.title.trim().length < 2) next.title = "Title must be at least 2 characters.";
    if (!f.authorId || f.authorId <= 0) next.authorId = "Select an author.";
    const isbnNormalized = f.isbn.replace(/[-\s]/g, "");
    if (f.isbn && !/^(97(8|9))?\d{9}(\d|X)$/i.test(isbnNormalized)) next.isbn = "ISBN must be ISBN-10 or ISBN-13.";
    if (f.publicationYear < 1450 || f.publicationYear > currentYear + 1) next.publicationYear = `Year must be between 1450 and ${currentYear + 1}.`;
    if (f.priceUsd < 0) next.priceUsd = "Price cannot be negative.";
    if (f.coverImageUrl && !isValidUrl(f.coverImageUrl)) next.coverImageUrl = "Enter a valid URL.";
    if (f.description.length > 1000) next.description = "Description must be ≤ 1000 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const isValidUrl = (s: string) => {
    try {
      new URL(s);
      return true;
    } catch {
      return false;
    }
  };

  const isDirty = useMemo(() => {
    if (!initialRef.current) return true;
    const a = { ...initialRef.current };
    const b = { ...form };
    // Normalize empties
    (Object.keys(a) as (keyof BookFormData)[]).forEach((k) => {
      // @ts-ignore
      if (a[k] === null) a[k] = "";
      // @ts-ignore
      if (b[k] === null) b[k] = "";
    });
    return JSON.stringify(a) !== JSON.stringify(b);
  }, [form]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate(form)) return;
    onSubmit({
      ...form,
      title: form.title.trim(),
      isbn: form.isbn.trim(),
      description: form.description.trim(),
      coverImageUrl: form.coverImageUrl.trim(),
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50 p-4" onMouseDown={onClose}>
      <div
        className="bg-slate-800 rounded-xl shadow-xl w-full max-w-lg p-6 relative ring-1 ring-slate-700"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-modal-title"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X size={20} />
        </button>

        <h3 id="book-modal-title" className="text-2xl font-bold mb-1 text-white">
          {initialData ? "Edit Book" : "Add New Book"}
        </h3>
        <p className="text-sm text-slate-400 mb-4">
          {initialData ? "Update the book details below." : "Fill in the details to create a new book."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title and Author */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1">Title</label>
              <FormInput
                ref={nameRef as any}
                name="title"
                value={form.title}
                onChange={handleFormChange}
                placeholder="Title"
                required
                aria-invalid={!!errors.title}
              />
              {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">Author</label>
              <select
                name="authorId"
                value={form.authorId}
                onChange={handleFormChange}
                className={clsx(
                  "w-full px-3 py-2 bg-slate-700 border rounded-md text-slate-100 focus:outline-none focus:ring-2",
                  errors.authorId ? "border-red-500 focus:ring-red-500" : "border-slate-600 focus:ring-indigo-500"
                )}
                required
              >
                <option value={0} disabled>{authorsLoading ? "Loading authors..." : "Select an author"}</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              {errors.authorId && <p className="mt-1 text-xs text-red-400">{errors.authorId}</p>}
            </div>
          </div>

          {/* ISBN / Year */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1">ISBN</label>
              <FormInput name="isbn" value={form.isbn} onChange={handleFormChange} placeholder="ISBN (optional)" />
              {errors.isbn && <p className="mt-1 text-xs text-red-400">{errors.isbn}</p>}
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Publication Year</label>
              <FormInput
                name="publicationYear"
                type="number"
                value={form.publicationYear}
                onChange={handleFormChange}
                placeholder="Year"
                min={1450}
                max={currentYear + 1}
              />
              {errors.publicationYear && <p className="mt-1 text-xs text-red-400">{errors.publicationYear}</p>}
            </div>
          </div>

          {/* Price / Cover URL */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1">Price (USD)</label>
              <FormInput
                name="priceUsd"
                type="number"
                step="0.01"
                min="0"
                value={form.priceUsd}
                onChange={handleFormChange}
                placeholder="0.00"
              />
              {errors.priceUsd && <p className="mt-1 text-xs text-red-400">{errors.priceUsd}</p>}
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Cover Image URL</label>
              <FormInput
                name="coverImageUrl"
                value={form.coverImageUrl}
                onChange={handleFormChange}
                placeholder="https://..."
              />
              {errors.coverImageUrl && <p className="mt-1 text-xs text-red-400">{errors.coverImageUrl}</p>}
            </div>
          </div>

          {/* Cover Preview */}
          {form.coverImageUrl && isValidUrl(form.coverImageUrl) && (
            <div className="flex items-center gap-4">
              <img
                src={form.coverImageUrl}
                alt="Cover preview"
                className="w-20 h-28 object-cover rounded-md ring-1 ring-slate-600"
              />
              <p className="text-xs text-slate-400">Preview</p>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="block text-sm text-slate-300 mb-1">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleFormChange}
              placeholder="Description (optional)"
              className="w-full h-28 p-3 bg-slate-700 border border-slate-600 rounded-md placeholder-slate-400 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              maxLength={1000}
            />
            <div className="text-right text-xs text-slate-400">{form.description.length}/1000</div>
            {errors.description && <p className="mt-1 text-xs text-red-400">{errors.description}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-4 rounded-md text-slate-300 bg-slate-700 hover:bg-slate-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isDirty || Object.keys(errors).length > 0 || !form.authorId || form.authorId === 0}
              className={clsx(
                "py-2 px-5 rounded-md text-white transition-colors",
                !isDirty || Object.keys(errors).length > 0 || !form.authorId || form.authorId === 0
                  ? "bg-indigo-600/60 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700"
              )}
            >
              {initialData ? "Save Changes" : "Add Book"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Book Card ---
interface BookCardProps {
  book: BookDTO;
  onEdit: (book: BookDTO) => void;
  onDelete: (id: number) => void;
}
const BookCard: React.FC<BookCardProps> = ({ book, onEdit, onDelete }) => (
  <li className="group bg-slate-800 rounded-lg shadow-md p-4 flex items-start gap-4 ring-1 ring-slate-700 hover:ring-indigo-500/40 transition">
    <img
      src={book.coverImageUrl || "https://via.placeholder.com/100x150.png?text=No+Cover"}
      alt={book.title}
      className="w-20 h-28 object-cover rounded-md flex-shrink-0"
    />
    <div className="flex-grow">
      <h3 className="text-lg font-semibold text-white">{book.title}</h3>
      <p className="text-slate-400 text-sm mb-2">by {book.author?.name || "Unknown Author"}</p>
      <div className="text-xs text-slate-400 mb-3 flex items-center gap-2">
        {book.isbn && <span className="px-2 py-0.5 rounded bg-slate-700">{book.isbn}</span>}
        {book.publicationYear && (
          <span className="px-2 py-0.5 rounded bg-slate-700">{book.publicationYear}</span>
        )}
      </div>
      <p className="text-indigo-400 font-semibold text-base">${(book.priceUsd ?? 0).toFixed(2)}</p>
    </div>
    <div className="flex flex-col gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition">
      <button
        onClick={() => onEdit(book)}
        className="p-2 rounded-full bg-slate-700 hover:bg-yellow-500 text-slate-300 hover:text-white transition-colors"
        title="Edit"
      >
        <Edit size={16} />
      </button>
      <button
        onClick={() => onDelete(book.id)}
        className="p-2 rounded-full bg-slate-700 hover:bg-red-600 text-slate-300 hover:text-white transition-colors"
        title="Delete"
      >
        <Trash2 size={16} />
      </button>
    </div>
  </li>
);

// --- Main Admin Dashboard ---
const SORT_OPTIONS = [
  { label: "Title A–Z", value: "title,asc" },
  { label: "Title Z–A", value: "title,desc" },
  { label: "Year new → old", value: "publicationYear,desc" },
  { label: "Year old → new", value: "publicationYear,asc" },
  { label: "Price low → high", value: "priceUsd,asc" },
  { label: "Price high → low", value: "priceUsd,desc" },
];

const AdminDashboard: React.FC = () => {
  const [books, setBooks] = useState<BookDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalState, setModalState] = useState<{ isOpen: boolean; book: BookDTO | null }>({
    isOpen: false,
    book: null,
  });

  // Search + pagination + sorting
  const [searchTerm, setSearchTerm] = useState("");
  const [pagination, setPagination] = useState({ currentPage: 0, totalPages: 0, pageSize: 10, totalElements: 0 });
  const [sort, setSort] = useState<string>(SORT_OPTIONS[0].value);
  const [refreshing, setRefreshing] = useState(false);

  // Delete dialog state
  const [toDelete, setToDelete] = useState<BookDTO | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const token = localStorage.getItem("token");

  const fetchBooks = (page = 0, search = searchTerm, sortParam = sort) => {
    setLoading((prev) => prev && page === 0); // keep skeleton only on initial load
    setRefreshing(true);
    setError(null);

    const params = new URLSearchParams({
      page: page.toString(),
      size: pagination.pageSize.toString(),
      q: search,
      sort: sortParam,
    });

    axios
      .get(`${API_ENDPOINTS.BOOKS.BASE}?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setBooks(res.data?.content || []);
        setPagination((prev) => ({
          ...prev,
          currentPage: res.data.number,
          totalPages: res.data.totalPages,
          totalElements: res.data.totalElements ?? prev.totalElements,
        }));
      })
      .catch(() => {
        setError("Failed to fetch books. Please try again.");
        toast.error("Failed to fetch books");
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  // Initial load
  useEffect(() => {
    fetchBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced search and page size/sort changes
  useEffect(() => {
    const id = setTimeout(() => {
      fetchBooks(0, searchTerm, sort);
    }, 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, pagination.pageSize, sort]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value);

  const handlePageChange = (newPage: number) => fetchBooks(newPage, searchTerm, sort);

  const handleDelete = (id: number) => {
    const item = books.find((b) => b.id === id) || null;
    setToDelete(item);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeletingId(toDelete.id);
    try {
      await axios.delete(API_ENDPOINTS.BOOKS.BY_ID(toDelete.id), {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Book deleted successfully");
      setBooks((prev) => prev.filter((b) => b.id !== toDelete.id));
    } catch {
      toast.error("Failed to delete book");
    } finally {
      setDeletingId(null);
      setToDelete(null);
    }
  };

  const handleOpenModal = (book: BookDTO | null) => setModalState({ isOpen: true, book });
  const handleCloseModal = () => setModalState({ isOpen: false, book: null });

  const handleSubmit = async (bookData: BookFormData) => {
    try {
      if (modalState.book) {
        await axios.put(API_ENDPOINTS.BOOKS.BY_ID(modalState.book.id), bookData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Book updated successfully");
      } else {
        await axios.post(API_ENDPOINTS.BOOKS.BASE, bookData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Book added successfully");
      }
      handleCloseModal();
      fetchBooks(pagination.currentPage);
    } catch (err) {
      toast.error("An error occurred while saving the book.");
      // eslint-disable-next-line no-console
      console.error(err);
    }
  };

  // --- Content renderers ---
  const SkeletonGrid = () => (
    <ul className="grid grid-cols-1 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <li key={i} className="bg-slate-800 rounded-lg shadow-md p-4 ring-1 ring-slate-700">
          <div className="flex gap-4">
            <div className="w-20 h-28 rounded-md bg-slate-700 animate-pulse" />
            <div className="flex-1 space-y-3">
              <div className="h-5 w-1/2 bg-slate-700 rounded animate-pulse" />
              <div className="h-4 w-1/3 bg-slate-700 rounded animate-pulse" />
              <div className="h-4 w-1/4 bg-slate-700 rounded animate-pulse" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );

  const renderContent = () => {
    if (loading) return <SkeletonGrid />;
    if (error)
      return (
        <div className="text-center py-10 px-6 bg-slate-800 rounded-lg ring-1 ring-slate-700">
          <p className="text-red-400 mb-3">{error}</p>
          <button
            onClick={() => fetchBooks(pagination.currentPage)}
            className="inline-flex items-center gap-2 px-3 py-2 bg-slate-700 text-slate-200 rounded-md hover:bg-slate-600"
          >
            <RefreshCcw size={16} /> Retry
          </button>
        </div>
      );
    if (books.length === 0) {
      return (
        <div className="text-center py-10 px-6 bg-slate-800 rounded-lg ring-1 ring-slate-700">
          <BookOpen className="mx-auto h-12 w-12 text-slate-500" />
          <h3 className="mt-2 text-lg font-medium text-white">No books found</h3>
          <p className="mt-1 text-sm text-slate-400">Get started by adding a new book.</p>
        </div>
      );
    }
    return (
      <ul className="grid grid-cols-1 gap-6">
        {books.map((book) => (
          <BookCard key={book.id} book={book} onEdit={handleOpenModal} onDelete={handleDelete} />
        ))}
      </ul>
    );
  };

  return (
    <div className="max-w-5xl mx-auto mt-10 px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white">Book Management</h2>
          <p className="text-sm text-slate-400">
            {pagination.totalElements} total • Page {pagination.currentPage + 1} of {Math.max(1, pagination.totalPages)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by title..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-64 pl-9 pr-3 py-2 bg-slate-700 border border-slate-600 rounded-md placeholder-slate-400 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <Search className="absolute left-2 top-2.5 h-5 w-5 text-slate-400" />
          </div>

          <button
            onClick={() => fetchBooks(pagination.currentPage)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 bg-slate-700 text-slate-200 py-2 px-3 rounded-md hover:bg-slate-600 disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCcw className={clsx("h-4 w-4", refreshing && "animate-spin")} />
            Refresh
          </button>

          <button
            onClick={() => handleOpenModal(null)}
            className="flex items-center gap-2 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors shadow-lg"
          >
            <Plus size={18} />
            Add New Book
          </button>
        </div>
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-400">Sort</label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-400">Page size</label>
          <select
            value={pagination.pageSize}
            onChange={(e) => setPagination((p) => ({ ...p, pageSize: Number(e.target.value) }))}
            className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {[5, 10, 20, 50].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {renderContent()}

      <div className="mt-6">
        <PaginationControls
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={handlePageChange}
        />
      </div>

      <BookFormModal isOpen={modalState.isOpen} onClose={handleCloseModal} onSubmit={handleSubmit} initialData={modalState.book} />

      {toDelete && (
        <ConfirmDialog
          title="Delete book"
          body={`Are you sure you want to delete "${toDelete.title}"? This action cannot be undone.`}
          confirmText={deletingId === toDelete.id ? "Deleting..." : "Delete"}
          loading={deletingId === toDelete.id}
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
};

export default AdminDashboard;