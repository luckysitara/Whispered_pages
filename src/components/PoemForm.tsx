"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, Image as ImageIcon, X, Check, AlertCircle, Loader2 
} from "lucide-react";
import Link from "next/link";
import RichEditor from "./RichEditor";
import DeleteButton from "./DeleteButton";

interface PoemFormProps {
  initialData?: {
    id: string;
    title: string;
    content: string;
    image: string | null;
    status: string;
    isMarkdown: boolean;
  };
}

export default function PoemForm({ initialData }: PoemFormProps) {
  const router = useRouter();
  const isEdit = !!initialData;

  const [title, setTitle] = useState(initialData?.title || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [image, setImage] = useState<string | null>(initialData?.image || null);
  const [status, setStatus] = useState(initialData?.status || "draft");
  const [isMarkdown, setIsMarkdown] = useState(initialData?.isMarkdown !== undefined ? initialData.isMarkdown : true);
  
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    // Limit file size to 2.5MB to keep database payload reasonable
    if (file.size > 2.5 * 1024 * 1024) {
      setError("Image size should be less than 2.5MB.");
      return;
    }

    setIsUploading(true);
    setError("");

    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImage(base64String);
        setIsUploading(false);
      };
      reader.onerror = () => {
        setError("Failed to read file.");
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setError("Failed to upload image. Please try again.");
      setIsUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }

    setIsSaving(true);
    setError("");

    const payload = {
      title: title.trim(),
      content,
      image,
      status,
      isMarkdown,
    };

    try {
      const url = isEdit ? `/api/poems/${initialData.id}` : "/api/poems";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save poem");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "An error occurred while saving. Please try again.";
      setError(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-accent/10 pb-6 mb-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-sm font-medium text-foreground/50 hover:text-accent transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Format Selector */}
          <div className="flex rounded-lg border border-accent/20 bg-card p-1 text-sm">
            <button
              type="button"
              onClick={() => setIsMarkdown(true)}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                isMarkdown
                  ? "bg-accent/10 text-accent"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              Markdown
            </button>
            <button
              type="button"
              onClick={() => setIsMarkdown(false)}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                !isMarkdown
                  ? "bg-accent/10 text-accent"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              Plain Text
            </button>
          </div>

          {/* Status Selector */}
          <div className="flex rounded-lg border border-accent/20 bg-card p-1 text-sm">
            <button
              type="button"
              onClick={() => setStatus("draft")}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                status === "draft"
                  ? "bg-amber-50 text-amber-800"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              Draft
            </button>
            <button
              type="button"
              onClick={() => setStatus("published")}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                status === "published"
                  ? "bg-emerald-50 text-emerald-800"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              Publish
            </button>
          </div>

          {isEdit && (
            <DeleteButton poemId={initialData.id} poemTitle={initialData.title} />
          )}

          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-foreground text-background px-5 py-2.5 text-sm font-semibold hover:bg-foreground/90 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Save Poem
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-100 p-3.5 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title of your poem..."
          className="w-full font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground bg-transparent border-b border-transparent focus:border-accent/25 focus:outline-none py-2 placeholder:text-foreground/35 transition-colors"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/60">
          Cover Image
        </label>
        
        {image ? (
          <div className="relative group aspect-[16/9] w-full max-w-xl overflow-hidden rounded-xl bg-accent/5 border border-accent/10">
            <img src={image} alt="Cover preview" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute right-4 top-4 rounded-full bg-black/60 p-2 text-white hover:bg-black/80 transition-colors cursor-pointer"
              title="Remove Cover Image"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center aspect-[16/6] w-full max-w-xl border-2 border-dashed border-accent/25 hover:border-accent rounded-xl bg-card/50 hover:bg-card transition-all cursor-pointer group">
            {isUploading ? (
              <div className="text-center">
                <Loader2 className="h-8 w-8 text-accent animate-spin mx-auto mb-2" />
                <span className="text-sm font-medium text-foreground/60">Uploading file...</span>
              </div>
            ) : (
              <div className="text-center p-6">
                <ImageIcon className="h-8 w-8 text-foreground/30 mx-auto mb-2 group-hover:text-accent transition-colors" />
                <span className="text-sm font-medium text-foreground/70 group-hover:text-accent transition-colors">
                  Upload cover image
                </span>
                <p className="text-xs text-foreground/40 mt-1">PNG, JPG or GIF up to 5MB</p>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              disabled={isUploading}
            />
          </label>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/60">
          Poem Content
        </label>
        <RichEditor value={content} onChange={setContent} isMarkdown={isMarkdown} />
      </div>
    </form>
  );
}
