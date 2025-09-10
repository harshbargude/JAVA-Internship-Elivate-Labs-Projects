import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { AuthorDTO } from "../dtos/AuthorDTO";
import AuthorFormModal from "./AuthorFormModal";

const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/api/authors`;

type Props = { isAdmin: boolean };

const AuthorList: React.FC<Props> = ({ isAdmin }) => {
  const [authors, setAuthors] = useState<AuthorDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editAuthor, setEditAuthor] = useState<AuthorDTO | null>(null);

  const [toDelete, setToDelete] = useState<AuthorDTO | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchAuthors = async () => {
    try {
      setError(null);
      setRefreshing(true);
      const res = await axios.get(API_BASE);
      const data = Array.isArray(res.data) ? res.data : res.data?.content ?? [];
      setAuthors(data);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || "Failed to load authors");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAuthors();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return authors;
    return authors.filter(
      (a) =>
        a.name?.toLowerCase().includes(q) ||
        (a.bio && a.bio.toLowerCase().includes(q))
    );
  }, [authors, query]);

  const openNewModal = () => {
    setEditAuthor(null);
    setModalOpen(true);
  };

  const openEditModal = (author: AuthorDTO) => {
    setEditAuthor(author);
    setModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeletingId(toDelete.id as number);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE}/${toDelete.id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      setAuthors((prev) => prev.filter((a) => a.id !== toDelete.id));
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || "Failed to delete author");
    } finally {
      setDeletingId(null);
      setToDelete(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">Authors</h2>
          <p className="text-sm text-gray-500">{authors.length} total</p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search authors..."
              className="w-full sm:w-64 rounded-lg border border-gray-300 bg-white px-3 py-2 pl-9 text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              aria-label="Search authors"
            />
            <svg
              className="pointer-events-none absolute left-2.5 top-2.5 h-5 w-5 text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M16.65 10.83a5.83 5.83 0 11-11.66 0 5.83 5.83 0 0111.66 0z" />
            </svg>
          </div>

          {isAdmin && (
            <button
              onClick={openNewModal}
              className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
              </svg>
              Add author
            </button>
          )}

          <button
            onClick={fetchAuthors}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
            aria-busy={refreshing}
          >
            <svg className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 12a8 8 0 018-8v3m0 10v3m7-7h3M3 12H0m17.657-5.657l2.121-2.121M4.222 19.778l-2.121 2.121M19.778 19.778l2.121 2.121M4.222 4.222L2.101 2.101" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
          <button onClick={fetchAuthors} className="ml-3 underline hover:no-underline">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gray-200 animate-pulse" />
                <div className="flex-1">
                  <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mb-2" />
                  <div className="h-3 w-48 bg-gray-200 rounded animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center">
          <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
            </svg>
          </div>
          <p className="text-gray-700 font-medium">
            {query ? "No authors match your search." : "No authors yet."}
          </p>
          {isAdmin && (
            <div className="mt-4">
              <button
                onClick={openNewModal}
                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                Add your first author
              </button>
            </div>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((author) => (
            <li
              key={author.id}
              className="group rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 text-white flex items-center justify-center font-semibold">
                    {author.name?.[0]?.toUpperCase() ?? "A"}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{author.name}</div>
                    {author.bio ? (
                      <div className="text-sm text-gray-600 leading-5 max-h-10 overflow-hidden">
                        {author.bio}
                      </div>
                    ) : (
                      <div className="text-sm text-gray-400">No bio</div>
                    )}
                  </div>
                </div>

                {isAdmin && (
                  <div className="flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition">
                    <button
                      onClick={() => openEditModal(author)}
                      className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5h2m2.586-2.586a2 2 0 112.828 2.828L7 19l-4 1 1-4L17.586 2.414z" />
                      </svg>
                      Edit
                    </button>
                    <button
                      onClick={() => setToDelete(author)}
                      disabled={deletingId === author.id}
                      className="inline-flex items-center gap-1 rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
                    >
                      {deletingId === author.id ? (
                        <>
                          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="4" fill="none" opacity="0.25" />
                            <path d="M4 12a8 8 0 018-8" stroke="white" strokeWidth="4" fill="none" />
                          </svg>
                          Deleting…
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Delete
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <AuthorFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        author={editAuthor}
        onSaved={() => {
          setModalOpen(false);
          fetchAuthors();
        }}
      />

      {toDelete && (
        <ConfirmDialog
          title="Delete author"
          body={`Are you sure you want to delete "${toDelete.name}"? This action cannot be undone.`}
          confirmText="Delete"
          onCancel={() => setToDelete(null)}
          onConfirm={handleConfirmDelete}
          loading={deletingId === toDelete.id}
        />
      )}
    </div>
  );
};

export default AuthorList;

function ConfirmDialog({
  title,
  body,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  loading,
}: {
  title: string;
  body?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative w-full max-w-sm rounded-xl bg-white p-5 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {body && <p className="mt-1 text-sm text-gray-600">{body}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {loading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            )}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}