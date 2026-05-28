import Link from "next/link"

import {
  ForumPostListItem,
  formatForumDate,
  getAuthorLabel,
  getPostExcerpt,
} from "@/lib/community"
import { cn } from "@/lib/utils"

type PostCardProps = {
  post: ForumPostListItem
  className?: string
}

function Avatar({ name }: { name: string }) {
  const label = name.trim().slice(0, 1).toUpperCase() || "U"

  return (
    <div className="flex size-10 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">
      {label}
    </div>
  )
}

export function PostCard({ post, className }: PostCardProps) {
  const authorLabel = getAuthorLabel(post.author)
  const commentCount = post.comments.length

  return (
    <article
      className={cn(
        "group rounded-2xl border border-border/70 bg-card/90 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg",
        className
      )}
    >
      <div className="flex items-start gap-4">
        <Avatar name={authorLabel} />

        <div className="min-w-0 flex-1">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link
              href={`/categories/${post.category.slug}`}
              className="rounded-full border border-border px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-foreground transition-colors hover:bg-muted"
            >
              {post.category.name}
            </Link>
            <span>{formatForumDate(post.createdAt)}</span>
            <span>댓글 {commentCount}</span>
          </div>

          <Link href={`/posts/${post.id}`} className="block">
            <h2 className="truncate text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-foreground/80">
              {post.title}
            </h2>
          </Link>

          <p className="mt-3 max-h-12 overflow-hidden text-sm leading-6 text-muted-foreground">
            {getPostExcerpt(post.content)}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-4 text-sm text-muted-foreground">
            <span>{authorLabel}</span>
            <Link
              href={`/posts/${post.id}`}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              읽어보기
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
