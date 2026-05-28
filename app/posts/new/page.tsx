import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { auth } from "@/lib/auth"
import { createPostAction } from "@/lib/community-actions"
import { getCategories } from "@/lib/community"
import { cn } from "@/lib/utils"

export default async function NewPostPage() {
  const session = await auth()
  const categories = await getCategories()

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>로그인이 필요해요</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              글을 작성하려면 Google 계정으로 먼저 로그인해 주세요.
            </p>
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "default" }), "w-full")}
            >
              로그인하러 가기
            </Link>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">게시판</p>
          <h1 className="text-3xl font-semibold tracking-tight">새 글 작성</h1>
        </div>
        <Link
          href="/"
          className={buttonVariants({ variant: "outline" })}
        >
          목록으로
        </Link>
      </div>

      <Card className="border-border/70 shadow-sm">
        <CardContent className="p-6">
          <form action={createPostAction} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="categorySlug" className="text-sm font-medium">
                카테고리
              </label>
              <select
                id="categorySlug"
                name="categorySlug"
                required
                defaultValue={categories[0]?.slug ?? ""}
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none ring-0 focus:border-ring"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="title" className="text-sm font-medium">
                제목
              </label>
              <input
                id="title"
                name="title"
                type="text"
                placeholder="글 제목을 입력해 주세요"
                required
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none ring-0 focus:border-ring"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="content" className="text-sm font-medium">
                본문
              </label>
              <textarea
                id="content"
                name="content"
                rows={12}
                placeholder="글 내용을 적어 주세요"
                required
                className="min-h-64 w-full rounded-2xl border border-border bg-background px-3 py-3 text-sm leading-6 outline-none ring-0 focus:border-ring"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <Link href="/" className={buttonVariants({ variant: "outline" })}>
                취소
              </Link>
              <Button type="submit" size="lg">
                등록하기
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
