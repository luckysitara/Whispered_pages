"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";

interface LikeButtonProps {
  poemId: string;
  initialLikes: number;
}

export default function LikeButton({ poemId, initialLikes }: LikeButtonProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [hasLiked, setHasLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    const likedPoems = JSON.parse(localStorage.getItem("liked_poems") || "[]");
    if (likedPoems.includes(poemId)) {
      const timer = setTimeout(() => setHasLiked(true), 0);
      return () => clearTimeout(timer);
    }
  }, [poemId]);

  const handleLike = async () => {
    if (hasLiked || isLiking) return;

    setIsLiking(true);
    setLikes((prev) => prev + 1);
    setHasLiked(true);

    try {
      const res = await fetch(`/api/poems/${poemId}/like`, {
        method: "POST",
      });

      if (res.ok) {
        const data = await res.json();
        setLikes(data.likes);
        
        const likedPoems = JSON.parse(localStorage.getItem("liked_poems") || "[]");
        if (!likedPoems.includes(poemId)) {
          likedPoems.push(poemId);
          localStorage.setItem("liked_poems", JSON.stringify(likedPoems));
        }
      } else {
        setLikes((prev) => prev - 1);
        setHasLiked(false);
      }
    } catch (error) {
      console.error("Liking failed:", error);
      setLikes((prev) => prev - 1);
      setHasLiked(false);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={hasLiked}
      className={`group flex items-center gap-2 rounded-full border px-5 py-2.5 font-sans text-sm font-semibold transition-all duration-300 ${
        hasLiked
          ? "border-red-100 bg-red-50 text-red-600 cursor-not-allowed"
          : "border-accent/20 bg-white text-foreground hover:border-red-200 hover:bg-red-50/30 hover:text-red-500 cursor-pointer"
      }`}
    >
      <Heart
        className={`h-4 w-4 transition-transform duration-300 group-active:scale-125 ${
          hasLiked ? "fill-red-500 text-red-500" : "text-foreground/50 group-hover:text-red-500"
        }`}
      />
      <span>
        {likes} {likes === 1 ? "Like" : "Likes"}
      </span>
    </button>
  );
}
