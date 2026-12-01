"use client";

import { STORIES } from "@/data/stories";
import { hapticTap } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";

// ============================================================
// Stories qatori — olovli halqalar
// ============================================================

export default function StoriesRow() {
  const openStory = useAppStore((s) => s.openStory);
  const seenIds = useAppStore((s) => s.seenStoryIds);

  return (
    <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
      {STORIES.map((story) => {
        const seen = seenIds.includes(story.id);
        return (
          <button
            key={story.id}
            type="button"
            onClick={() => {
              hapticTap("light");
              openStory(story.id);
            }}
            className="flex w-[66px] shrink-0 flex-col items-center gap-2 transition-transform active:scale-[0.93]"
          >
            <span className="relative block">
              {/* Tashqi glow — faqat ko'rilmaganlarda */}
              {!seen && (
                <span className="absolute -inset-1 rounded-full bg-ffs-ember/30 blur-md" />
              )}

              <span
                className={`relative block rounded-full p-[2px] ${
                  seen ? "bg-white/12" : "bg-ember-grad"
                }`}
              >
                <span className="orb flex h-[60px] w-[60px] items-center justify-center rounded-full border-[2.5px] border-ffs-base">
                  <span className="relative z-10 text-[25px] leading-none">
                    {story.emoji}
                  </span>
                </span>
              </span>
            </span>

            <span
              className={`max-w-full truncate font-display text-[10px] uppercase tracking-[0.12em] ${
                seen ? "text-ffs-faint" : "text-ffs-text"
              }`}
            >
              {story.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
