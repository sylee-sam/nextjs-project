import "server-only"

import { db } from "@/lib/db"

export type ForumAuthor = {
  name: string | null
  email: string | null
  image: string | null
}

export type ForumCategory = {
  id: string
  name: string
  slug: string
  order: number
}

export type ForumPostListItem = {
  id: string
  title: string
  content: string
  createdAt: Date
  updatedAt: Date
  category: ForumCategory
  author: ForumAuthor
  comments: { id: string }[]
}

export type ForumComment = {
  id: string
  content: string
  createdAt: Date
  updatedAt: Date
  author: ForumAuthor
}

export type ForumPostDetail = ForumPostListItem & {
  comments: ForumComment[]
}

const defaultCategories = [
  { name: "공지", slug: "notice", order: 0 },
  { name: "자유게시판", slug: "free", order: 1 },
  { name: "질문답변", slug: "qna", order: 2 },
] as const

export async function ensureDefaultCategories() {
  await db.category.createMany({
    data: defaultCategories.map((category) => ({ ...category })),
    skipDuplicates: true,
  })
}

export async function getCategories() {
  await ensureDefaultCategories()

  return db.category.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  })
}

export async function getCategoryBySlug(slug: string) {
  await ensureDefaultCategories()

  return db.category.findUnique({
    where: { slug },
  })
}

export async function getRecentPosts(categorySlug?: string) {
  await ensureDefaultCategories()

  return db.post.findMany({
    where: categorySlug
      ? {
          category: { slug: categorySlug },
        }
      : undefined,
    include: {
      category: true,
      author: {
        select: {
          name: true,
          email: true,
          image: true,
        },
      },
      comments: {
        select: {
          id: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  })
}

export async function getPostById(postId: string) {
  await ensureDefaultCategories()

  return db.post.findUnique({
    where: { id: postId },
    include: {
      category: true,
      author: {
        select: {
          name: true,
          email: true,
          image: true,
        },
      },
      comments: {
        include: {
          author: {
            select: {
              name: true,
              email: true,
              image: true,
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  })
}

export async function getCategoryFeed(categorySlug: string) {
  const category = await getCategoryBySlug(categorySlug)
  if (!category) {
    return null
  }

  const posts = await getRecentPosts(categorySlug)
  return { category, posts }
}

export function formatForumDate(value: Date) {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value)
}

export function getAuthorLabel(author: ForumAuthor) {
  return author.name?.trim() || author.email?.split("@")[0] || "익명"
}

export function getPostExcerpt(content: string, length = 120) {
  const compact = content.replace(/\s+/g, " ").trim()
  if (compact.length <= length) {
    return compact
  }

  return `${compact.slice(0, length)}...`
}
