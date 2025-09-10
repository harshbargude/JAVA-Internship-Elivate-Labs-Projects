import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { API_ENDPOINTS } from "../config/api";
import { BookDTO } from "../dtos/BookDTO";
import { ArrowLeft, RefreshCcw, Share2, BookOpen, Hash, Calendar, DollarSign } from "lucide-react";

const placeholderCover = "https://via.placeholder.com/320x480.png?text=No+Cover";

const BookDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState<BookDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBook = async () => {
    if (!id) {
      setError("Invalid book ID");
      setLoading(false);
      return;
    }
    try {
      setError(null);
      setRefreshing(true);
      const res = await axios.get(API_ENDPOINTS.BOOKS.BY_ID(id));
      setBook(res.data);
    } catch (e) {
      setError("Failed to fetch book details");
      toast.error("Failed to fetch book details");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBook();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const formattedPrice = useMemo(() => {
    if (typeof book?.priceUsd !== "number") return null;
    try {
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(book.priceUsd);
    } catch {
      return `$${book?.priceUsd?.toFixed(2)}`;
    }
  }, [book]);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: book?.title ?? "Book", url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard");
      } else {
        toast.info("Sharing not supported");
      }
    } catch {
      // user canceled or share failed silently
    }
  };

  // Skeleton UI
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto mt-10 px-4">
        <div className="mb-4 flex items-center gap-3">
          <div className="h-9 w-24 rounded bg-slate-800 animate-pulse" />
          <div className="h-9 w-24 rounded bg-slate-800 animate-pulse" />
          <div className="h-9 w-24 rounded bg-slate-800 animate-pulse" />
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="aspect-[3/4] w-full rounded-lg bg-slate-800 animate-pulse" />
            <div className="md:col-span-2 space-y-3">
              <div className="h-8 w-3/4 bg-slate-800 rounded animate-pulse" />
              <div className="h-4 w-1/2 bg-slate-800 rounded animate-pulse" />
              <div className="flex gap-2">
                <div className="h-6 w-24 bg-slate-800 rounded animate-pulse" />
                <div className="h-6 w-24 bg-slate-800 rounded animate-pulse" />
                <div className="h-6 w-24 bg-slate-800 rounded animate-pulse" />
              </div>
              <div className="h-24 w-full bg-slate-800 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="max-w-md mx-auto mt-16 px-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
          <BookOpen className="mx-auto h-12 w-12 text-slate-500" />
          <h3 className="mt-3 text-lg font-semibold text-white">Something went wrong</h3>
          <p className="mt-1 text-sm text-slate-400">{error ?? "Unable to load book."}</p>
          <div className="mt-5 flex justify-center gap-2">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 rounded-md bg-slate-800 px-4 py-2 text-slate-200 border border-slate-700 hover:bg-slate-700"
            >
              <ArrowLeft size={16} />
              Go Back
            </button>
            <button
              onClick={fetchBook}
              className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
            >
              <RefreshCcw size={16} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto mt-10 px-4">
      {/* Header actions */}
      <div className="mb-4 flex items-center gap-2">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-md bg-slate-800 px-3 py-2 text-slate-200 border border-slate-700 hover:bg-slate-700"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <button
          onClick={fetchBook}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-md bg-slate-800 px-3 py-2 text-slate-200 border border-slate-700 hover:bg-slate-700 disabled:opacity-50"
          title="Refresh"
        >
          <RefreshCcw className={refreshing ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          Refresh
        </button>
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-2 rounded-md bg-slate-800 px-3 py-2 text-slate-200 border border-slate-700 hover:bg-slate-700"
        >
          <Share2 size={16} />
          Share
        </button>
      </div>

      {/* Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Cover */}
          <div className="md:col-span-1">
            <div className="aspect-[3/4] w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-800">
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <img
                src={book.coverImageUrl || placeholderCover}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = placeholderCover;
                }}
                alt={book.title}
                className="h-full w-full object-cover"
              />
            </div>
            {book.coverImageUrl && (
              <a
                href={book.coverImageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 block text-xs text-indigo-300 hover:text-indigo-200"
              >
                Open full image
              </a>
            )}
          </div>

          {/* Details */}
          <div className="md:col-span-2">
            <h1 className="text-3xl font-bold text-white">{book.title}</h1>
            <p className="mt-1 text-slate-300">by {book.author?.name || "Unknown Author"}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              {book.isbn && (
                <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-slate-300 border border-slate-700">
                  <Hash size={14} />
                  ISBN: {book.isbn}
                </span>
              )}
              {typeof book.publicationYear === "number" && (
                <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-slate-300 border border-slate-700">
                  <Calendar size={14} />
                  {book.publicationYear}
                </span>
              )}
              {formattedPrice && (
                <span className="inline-flex items-center gap-1 rounded bg-indigo-600/20 px-2 py-1 text-indigo-300 border border-indigo-700/40">
                  <DollarSign size={14} />
                  {formattedPrice}
                </span>
              )}
            </div>

            {book.description && (
              <div className="mt-5">
                <h2 className="text-sm font-semibold text-slate-200 mb-1">Description</h2>
                <p className="text-slate-300 leading-6 whitespace-pre-line">{book.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;