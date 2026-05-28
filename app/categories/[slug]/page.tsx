import Link from "next/link"
import { notFound } from "next/navigation"

import { PostCard } from "@/components/community/post-card"
import { buttonVariants } from "@/components/ui/button"
import { getCategoryFeed, getCategories } from "@/lib/community"
import { cn } from "@/lib/utils"

type CategoryPageProps = {
  params: Promise<{
    slug: string
  }>
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params
  const [categories, feed] = await Promise.all([
    getCategories(),
    getCategoryFeed(slug),
  ])

  if (!feed) {
    notFound()
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">카테고리</p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {feed.category.name}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {feed.category.name} 게시글만 모아봤어요.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/"
            className={buttonVariants({ variant: "outline" })}
          >
            전체 보기
          </Link>
          <Link
            href="/posts/new"
            className={buttonVariants({ variant: "default" })}
          >
            글쓰기
          </Link>
        </div>
      </div>

      <section className="mb-6 flex flex-wrap gap-2">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/categories/${category.slug}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              category.slug === feed.category.slug &&
                "border-foreground bg-foreground text-background hover:bg-foreground hover:text-background"
            )}
          >
            {category.name}
          </Link>
        ))}
      </section>

      {feed.posts.length ? (
        <div className="grid gap-4">
          {feed.posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-sm text-muted-foreground">
          아직 이 카테고리에는 글이 없습니다.
        </div>
      )}
    </main>
  )
}
