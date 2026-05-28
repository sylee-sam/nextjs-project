import Link from "next/link"

import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button"
import { PostCard } from "@/components/community/post-card"
import { auth, signOut } from "@/lib/auth"
import { getCategories, getRecentPosts } from "@/lib/community"
import { cn } from "@/lib/utils"

export default async function Home() {
  const session = await auth()
  const [categories, posts] = await Promise.all([getCategories(), getRecentPosts()])

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.95),_rgba(243,244,246,0.8)_45%,_rgba(229,231,235,0.65))] px-4 py-8 text-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <section className="overflow-hidden rounded-[2rem] border border-border/70 bg-card/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Community board
              </p>
              <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">
                네이버카페처럼
                <br />
                글과 댓글이 이어지는 공간
              </h1>
              <p className="max-w-xl text-base leading-7 text-muted-foreground">
                카테고리별로 글을 모으고, 상세 페이지에서 댓글을 남기는
                간단한 커뮤니티 V1입니다. 로그인하면 바로 글을 쓸 수 있어요.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background/80 p-4">
              {session ? (
                <>
                  <div className="text-sm text-muted-foreground">
                    로그인됨
                  </div>
                  <div className="text-base font-medium">
                    {session.user?.name || session.user?.email}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href="/posts/new"
                      className={buttonVariants({ variant: "default" })}
                    >
                      글쓰기
                    </Link>
                    <form
                      action={async () => {
                        "use server"
                        await signOut({ redirectTo: "/" })
                      }}
                    >
                      <Button type="submit" variant="outline">
                        로그아웃
                      </Button>
                    </form>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-sm text-muted-foreground">
                    로그인 후 글과 댓글을 남길 수 있습니다.
                  </div>
                  <Link
                    href="/login"
                    className={buttonVariants({ variant: "default" })}
                  >
                    Google로 로그인
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="flex flex-wrap gap-2">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-full"
            )}
          >
            전체
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "rounded-full"
              )}
            >
              {category.name}
            </Link>
          ))}
        </section>

        <section className="grid gap-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                최신 게시글
              </h2>
              <p className="text-sm text-muted-foreground">
                카테고리별 글을 빠르게 확인해 보세요.
              </p>
            </div>
            <Link
              href="/posts/new"
              className={buttonVariants({ variant: "outline" })}
            >
              새 글 작성
            </Link>
          </div>

          {posts.length ? (
            <div className="grid gap-4">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-sm text-muted-foreground">
              아직 글이 없습니다. 첫 글을 남겨 보세요.
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
