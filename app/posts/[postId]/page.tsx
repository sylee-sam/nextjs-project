import Link from "next/link"
import { notFound } from "next/navigation"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { auth } from "@/lib/auth"
import { createCommentAction } from "@/lib/community-actions"
import {
  formatForumDate,
  getAuthorLabel,
  getPostById,
} from "@/lib/community"
import { cn } from "@/lib/utils"

type PostPageProps = {
  params: Promise<{
    postId: string
  }>
}

function Avatar({ name }: { name: string }) {
  const label = name.trim().slice(0, 1).toUpperCase() || "U"

  return (
    <div className="flex size-11 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">
      {label}
    </div>
  )
}

export default async function PostDetailPage({ params }: PostPageProps) {
  const { postId } = await params
  const [session, post] = await Promise.all([auth(), getPostById(postId)])

  if (!post) {
    notFound()
  }

  const authorLabel = getAuthorLabel(post.author)

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          목록으로
        </Link>
        <Link
          href={`/categories/${post.category.slug}`}
          className={buttonVariants({ variant: "ghost" })}
        >
          {post.category.name}
        </Link>
      </div>

      <Card className="mb-6 border-border/70 shadow-sm">
        <CardContent className="p-6">
          <div className="mb-4 flex items-start gap-4">
            <Avatar name={authorLabel} />
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{post.category.name}</span>
                <span>{formatForumDate(post.createdAt)}</span>
                <span>댓글 {post.comments.length}</span>
              </div>
              <h1 className="text-3xl font-semibold tracking-tight">
                {post.title}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                작성자 {authorLabel}
              </p>
            </div>
          </div>

          <div className="whitespace-pre-wrap rounded-2xl border border-border bg-background p-5 text-sm leading-7 text-foreground">
            {post.content}
          </div>
        </CardContent>
      </Card>

      <section id="comments" className="space-y-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">댓글</h2>
            <p className="text-sm text-muted-foreground">
              게시글 아래에서 바로 의견을 남겨보세요.
            </p>
          </div>
        </div>

        <Card className="border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle>댓글 작성</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {session ? (
              <form action={createCommentAction} className="space-y-4">
                <input type="hidden" name="postId" value={post.id} />
                <textarea
                  name="content"
                  rows={4}
                  placeholder="댓글을 남겨 보세요"
                  required
                  className="w-full rounded-2xl border border-border bg-background px-3 py-3 text-sm leading-6 outline-none ring-0 focus:border-ring"
                />
                <div className="flex items-center justify-end">
                  <Button type="submit">댓글 등록</Button>
                </div>
              </form>
            ) : (
              <div className="space-y-3 rounded-2xl border border-dashed border-border bg-muted/40 p-4 text-sm text-muted-foreground">
                <p>댓글을 남기려면 로그인이 필요합니다.</p>
                <Link
                  href="/login"
                  className={cn(buttonVariants({ variant: "default" }))}
                >
                  로그인하기
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-3">
          {post.comments.length ? (
            post.comments.map((comment) => {
              const commentAuthor = getAuthorLabel(comment.author)

              return (
                <article
                  key={comment.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <Avatar name={commentAuthor} />
                    <div>
                      <div className="font-medium">{commentAuthor}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatForumDate(comment.createdAt)}
                      </div>
                    </div>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">
                    {comment.content}
                  </p>
                </article>
              )
            })
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-sm text-muted-foreground">
              아직 댓글이 없습니다. 첫 댓글을 남겨보세요.
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
