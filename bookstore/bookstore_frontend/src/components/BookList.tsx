import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { BookDTO } from "../dtos/BookDTO";
import { API_ENDPOINTS } from "../config/api";

type SortKey = "title" | "author" | "year" | "price";
type SortDir = "asc" | "desc";

const BookList: React.FC = () => {
  const [books, setBooks] = useState<BookDTO[]>([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(12);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [sortKey, setSortKey] = useState<SortKey>("title");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const [view, setView] = useState<"grid" | "list">("grid");
  const [infinite, setInfinite] = useState(true);

  const [quickView, setQuickView] = useState<BookDTO | null>(null);

  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const navigate = useNavigate();
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Load favorites from localStorage
  useEffect(() => {
    const raw = localStorage.getItem("favoriteBooks");
    if (raw) {
      try {
        setFavorites(new Set(JSON.parse(raw)));
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  // Persist favorites
  useEffect(() => {
    localStorage.setItem("favoriteBooks", JSON.stringify(Array.from(favorites)));
  }, [favorites]);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim().toLowerCase()), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Fetch books (supports both pagination and infinite-append modes)
  useEffect(() => {
    let cancelled = false;
    const fetchBooks = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(API_ENDPOINTS.BOOKS.PAGINATED(page, size));
        if (!cancelled) {
          if (Array.isArray(res.data?.content)) {
            setTotalPages(res.data.totalPages || 1);
            setBooks(prev =>
              infinite && page > 0 ? [...prev, ...res.data.content] : res.data.content
            );
          } else {
            setBooks(prev => (infinite && page > 0 ? prev : []));
            setError("API did not return a book list");
            toast.error("API did not return a book list");
          }
        }
      } catch (e) {
        if (!cancelled) {
          setError("Failed to fetch books");
          toast.error("Failed to fetch books");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchBooks();
    return () => {
      cancelled = true;
    };
  }, [page, size, infinite]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (!infinite) return;
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      entries => {
        const first = entries[0];
        if (first.isIntersecting && !loading && page + 1 < totalPages) {
          setPage(p => p + 1);
        }
      },
      { threshold: 1.0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [infinite, loading, page, totalPages]);

  const initialLoading = loading && books.length === 0;

  // Utilities
  const asKey = (b: BookDTO) => String((b as any).id ?? "");
  const isFav = (b: BookDTO) => favorites.has(asKey(b));
  const toggleFav = (book: BookDTO) => {
    const id = asKey(book);
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const formatPrice = (n?: number) =>
    typeof n === "number" ? `$${n.toFixed(2)}` : "—";

  const coverSeed = (book: BookDTO) => encodeURIComponent(asKey(book) || book.title || "book");
  const coverUrl = (book: BookDTO) =>
    // Placeholder cover; swap with book.coverUrl if available
    book.coverImageUrl;

  // Derived, filtered & sorted
  const visibleBooks = useMemo(() => {
    let list = [...books];

    if (debouncedSearch) {
      list = list.filter(b => {
        const t = (b.title || "").toLowerCase();
        const a = (b.author?.name || "").toLowerCase();
        return t.includes(debouncedSearch) || a.includes(debouncedSearch);
      });
    }

    const getVal = (b: BookDTO) => {
      switch (sortKey) {
        case "title":
          return (b.title || "").toLowerCase();
        case "author":
          return (b.author?.name || "").toLowerCase();
        case "year":
          return typeof b.publicationYear === "number" ? b.publicationYear : Number.NEGATIVE_INFINITY;
        case "price":
          return typeof (b as any).priceUsd === "number" ? (b as any).priceUsd : Number.POSITIVE_INFINITY;
        default:
          return "";
      }
    };

    list.sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (typeof va === "number" && typeof vb === "number") {
        return sortDir === "asc" ? va - vb : vb - va;
      }
      const cmp = String(va).localeCompare(String(vb), undefined, { numeric: true, sensitivity: "base" });
      return sortDir === "asc" ? cmp : -cmp;
    });

    return list;
  }, [books, debouncedSearch, sortKey, sortDir]);

  const canPrev = page > 0;
  const canNext = page + 1 < totalPages;

  const handleRetry = () => {
    setError(null);
    setPage(0);
  };

  const resetListMode = (useInfinite: boolean) => {
    setInfinite(useInfinite);
    setPage(0);
  };

  const handleCardKeyDown = (e: React.KeyboardEvent, id: any) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      navigate(`/books/${id}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto mt-8 px-4">
      {/* Header + Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-purple-700 drop-shadow-sm">
            Explore Books
          </h2>
          <p className="text-sm text-gray-500">Browse, search, sort, and enjoy.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by title or author..."
              aria-label="Search books"
              className="w-full sm:w-72 pl-10 pr-3 py-2 rounded-full border border-gray-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.3-4.3M11 19a8 8 0 100-16 8 8 0 000 16z" />
            </svg>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Sort</label>
            <div className="flex items-center gap-2">
              <select
                value={sortKey}
                onChange={e => setSortKey(e.target.value as SortKey)}
                className="rounded-lg border-gray-200 text-sm py-2 px-2 shadow-sm focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="title">Title</option>
                <option value="author">Author</option>
                <option value="year">Year</option>
                <option value="price">Price</option>
              </select>
              <button
                aria-label="Toggle sort direction"
                onClick={() => setSortDir(d => (d === "asc" ? "desc" : "asc"))}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600"
              >
                {sortDir === "asc" ? (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 10l5-5 5 5H7z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 14l5 5 5-5H7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Page size */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Page size</label>
            <select
              value={size}
              onChange={e => {
                setSize(Number(e.target.value));
                setPage(0);
              }}
              className="rounded-lg border-gray-200 text-sm py-2 px-2 shadow-sm focus:ring-purple-500 focus:border-purple-500"
            >
              {[6, 9, 12, 18, 24].map(n => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          {/* View toggle */}
          <div className="flex items-center rounded-lg border border-gray-200 overflow-hidden">
            <button
              onClick={() => setView("grid")}
              className={`px-3 py-2 text-sm ${view === "grid" ? "bg-purple-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
              aria-label="Grid view"
              title="Grid view"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z" />
              </svg>
            </button>
            <button
              onClick={() => setView("list")}
              className={`px-3 py-2 text-sm ${view === "list" ? "bg-purple-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
              aria-label="List view"
              title="List view"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h16v2H4v-2z" />
              </svg>
            </button>
          </div>

          {/* Mode toggle */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Mode</span>
            <div className="flex items-center rounded-full border border-gray-200 overflow-hidden">
              <button
                onClick={() => resetListMode(true)}
                className={`px-3 py-2 text-sm ${infinite ? "bg-purple-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
                title="Infinite scroll"
              >
                Infinite
              </button>
              <button
                onClick={() => resetListMode(false)}
                className={`px-3 py-2 text-sm ${!infinite ? "bg-purple-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
                title="Pagination"
              >
                Pages
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && books.length === 0 && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-6 flex items-center justify-between mb-6">
          <div>
            <div className="font-semibold mb-1">Something went wrong</div>
            <div className="text-sm opacity-80">{error}</div>
          </div>
          <button
            onClick={handleRetry}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg shadow"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State (after filtering) */}
      {!initialLoading && visibleBooks.length === 0 && !error && (
        <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-2xl">
          <div className="text-2xl font-semibold text-gray-800 mb-2">No books found</div>
          <div className="text-gray-500 mb-4">
            Try adjusting search or filters.
          </div>
          <button
            onClick={() => {
              setSearch("");
              setSortKey("title");
              setSortDir("asc");
            }}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg shadow"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* List/Grid */}
      {view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {initialLoading
            ? Array.from({ length: Math.min(size, 12) }).map((_, i) => (
                <div key={`s-${i}`} className="bg-white rounded-xl shadow p-4 border border-purple-50 animate-pulse">
                  <div className="h-44 bg-gray-200 rounded-lg mb-4" />
                  <div className="h-4 bg-gray-200 rounded mb-2 w-3/4" />
                  <div className="h-3 bg-gray-200 rounded mb-2 w-1/2" />
                  <div className="h-3 bg-gray-200 rounded mb-4 w-2/3" />
                  <div className="h-8 bg-gray-200 rounded w-24 ml-auto" />
                </div>
              ))
            : visibleBooks.map(book => (
                <div
                  key={asKey(book)}
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/books/${(book as any).id}`)}
                  onKeyDown={e => handleCardKeyDown(e, (book as any).id)}
                  className="group bg-white rounded-xl shadow-lg border border-purple-100 overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  {/* Cover */}
                  <div className="relative h-44 bg-gradient-to-br from-purple-50 to-purple-100">
                    <img
                      src={coverUrl(book)}
                      alt={book.title || "Book cover"}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    {/* Favorite */}
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        toggleFav(book);
                      }}
                      aria-label={isFav(book) ? "Remove from favorites" : "Add to favorites"}
                      className="absolute top-3 right-3 p-2 rounded-full bg-white/90 border border-gray-100 shadow-sm hover:bg-white"
                    >
                      {isFav(book) ? (
                        <svg className="w-5 h-5 text-red-500" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 21s-6.716-4.13-9.428-7.243C.38 11.31.63 7.77 3.222 6.108A5.31 5.31 0 0112 8.2a5.31 5.31 0 018.778-2.092c2.592 1.662 2.842 5.202.65 7.649C18.716 16.87 12 21 12 21z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 21s-6.716-4.13-9.428-7.243C.38 11.31.63 7.77 3.222 6.108A5.31 5.31 0 0112 8.2a5.31 5.31 0 018.778-2.092c2.592 1.662 2.842 5.202.65 7.649C18.716 16.87 12 21 12 21z" />
                        </svg>
                      )}
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="font-bold text-lg text-purple-800 mb-1 truncate" title={book.title}>
                      {book.title}
                    </div>
                    <div className="text-gray-600 mb-1">
                      by <span className="font-semibold">{book.author?.name || "Unknown"}</span>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="text-sm text-gray-500">
                        {book.publicationYear ? `Published: ${book.publicationYear}` : ""}
                      </div>
                      <div className="text-purple-700 font-semibold">
                        {formatPrice((book as any).priceUsd)}
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2 justify-end">
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          setQuickView(book);
                        }}
                        className="px-3 py-2 rounded-md text-sm border border-gray-200 hover:bg-gray-50"
                      >
                        Quick view
                      </button>
                      <button className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-md text-sm shadow">
                        View details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
        </div>
      ) : (
        // List view
        <div className="flex flex-col gap-4">
          {initialLoading
            ? Array.from({ length: Math.min(size, 10) }).map((_, i) => (
                <div key={`sl-${i}`} className="bg-white rounded-xl shadow p-4 border border-purple-50 animate-pulse flex gap-4">
                  <div className="w-24 h-24 bg-gray-200 rounded-lg" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded mb-2 w-2/3" />
                    <div className="h-3 bg-gray-200 rounded mb-2 w-1/3" />
                    <div className="h-3 bg-gray-200 rounded mb-2 w-1/2" />
                  </div>
                </div>
              ))
            : visibleBooks.map(book => (
                <div
                  key={asKey(book)}
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/books/${(book as any).id}`)}
                  onKeyDown={e => handleCardKeyDown(e, (book as any).id)}
                  className="bg-white rounded-xl shadow border border-purple-100 p-4 flex gap-4 items-center cursor-pointer hover:shadow-2xl transition-shadow focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  <img
                    src={coverUrl(book)}
                    alt={book.title || "Book cover"}
                    className="w-24 h-24 object-cover rounded-lg"
                    loading="lazy"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-lg text-purple-800 truncate" title={book.title}>
                      {book.title}
                    </div>
                    <div className="text-gray-600">
                      by <span className="font-semibold">{book.author?.name || "Unknown"}</span>
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      {book.publicationYear ? `Published: ${book.publicationYear}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-purple-700 font-semibold">{formatPrice((book as any).priceUsd)}</div>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        setQuickView(book);
                      }}
                      className="px-3 py-2 rounded-md text-sm border border-gray-200 hover:bg-gray-50"
                    >
                      Quick view
                    </button>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        toggleFav(book);
                      }}
                      aria-label={isFav(book) ? "Remove from favorites" : "Add to favorites"}
                      className="p-2 rounded-full border border-gray-200 hover:bg-gray-50"
                    >
                      {isFav(book) ? (
                        <svg className="w-5 h-5 text-red-500" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 21s-6.716-4.13-9.428-7.243C.38 11.31.63 7.77 3.222 6.108A5.31 5.31 0 0112 8.2a5.31 5.31 0 018.778-2.092c2.592 1.662 2.842 5.202.65 7.649C18.716 16.87 12 21 12 21z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 21s-6.716-4.13-9.428-7.243C.38 11.31.63 7.77 3.222 6.108A5.31 5.31 0 0112 8.2a5.31 5.31 0 018.778-2.092c2.592 1.662 2.842 5.202.65 7.649C18.716 16.87 12 21 12 21z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              ))}
        </div>
      )}

      {/* Bottom controls / pagination */}
      {!infinite && totalPages > 1 && (
        <div className="flex flex-wrap justify-center items-center gap-3 mt-8">
          <button
            className="px-3 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50"
            onClick={() => setPage(0)}
            disabled={!canPrev}
            title="First page"
          >
            « First
          </button>
          <button
            className="px-3 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50"
            onClick={() => setPage(p => p - 1)}
            disabled={!canPrev}
            title="Previous page"
          >
            ‹ Prev
          </button>
          <span className="mx-2 text-sm md:text-base font-semibold text-purple-700">
            Page {page + 1} of {totalPages}
          </span>
          <button
            className="px-3 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50"
            onClick={() => setPage(p => p + 1)}
            disabled={!canNext}
            title="Next page"
          >
            Next ›
          </button>
          <button
            className="px-3 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50"
            onClick={() => setPage(totalPages - 1)}
            disabled={!canNext}
            title="Last page"
          >
            Last »
          </button>
          <div className="flex items-center gap-2 ml-2">
            <label className="text-sm text-gray-500">Jump</label>
            <input
              type="number"
              min={1}
              max={totalPages}
              className="w-20 px-2 py-2 rounded border border-gray-200"
              onKeyDown={e => {
                if (e.key === "Enter") {
                  const val = Number((e.target as HTMLInputElement).value);
                  if (val >= 1 && val <= totalPages) {
                    setPage(val - 1);
                  }
                }
              }}
              placeholder={`${page + 1}`}
            />
          </div>
        </div>
      )}

      {/* Infinite scroll sentinel + spinner */}
      {infinite && (
        <div ref={sentinelRef} className="h-12 flex items-center justify-center mt-8">
          {loading && books.length > 0 && (
            <div className="flex items-center gap-2 text-gray-500">
              <svg className="animate-spin h-5 w-5 text-purple-600" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
              </svg>
              Loading more...
            </div>
          )}
        </div>
      )}

      {/* Quick View Modal */}
      {quickView && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setQuickView(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="relative h-48 bg-gradient-to-br from-purple-50 to-purple-100">
              <img
                src={coverUrl(quickView)}
                alt={quickView.title || "Book cover"}
                className="w-full h-full object-cover"
              />
              <button
                className="absolute top-3 right-3 p-2 rounded-full bg-white border border-gray-200"
                onClick={() => setQuickView(null)}
                aria-label="Close"
              >
                <svg className="w-5 h-5 text-gray-700" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6.225 4.811L4.81 6.225 10.586 12l-5.775 5.775 1.414 1.414L12 13.414l5.775 5.775 1.414-1.414L13.414 12l5.775-5.775-1.414-1.414L12 10.586z" />
                </svg>
              </button>
            </div>
            <div className="p-5">
              <div className="text-2xl font-bold text-purple-800 mb-1">{quickView.title}</div>
              <div className="text-gray-600 mb-2">
                by <span className="font-semibold">{quickView.author?.name || "Unknown"}</span>
              </div>
              <div className="text-sm text-gray-500 mb-4">
                {quickView.publicationYear ? `Published: ${quickView.publicationYear}` : ""}
              </div>
              <div className="flex items-center justify-between">
                <div className="text-xl font-semibold text-purple-700">
                  {formatPrice((quickView as any).priceUsd)}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      toggleFav(quickView);
                    }}
                    className="px-4 py-2 rounded-md border border-gray-200 hover:bg-gray-50"
                  >
                    {isFav(quickView) ? "Unfavorite" : "Favorite"}
                  </button>
                  <button
                    onClick={() => navigate(`/books/${(quickView as any).id}`)}
                    className="px-4 py-2 rounded-md bg-purple-600 hover:bg-purple-700 text-white shadow"
                  >
                    View details
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookList;