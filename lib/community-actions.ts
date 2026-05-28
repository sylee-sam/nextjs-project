"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import {
  ensureDefaultCategories,
  getCategoryBySlug,
} from "@/lib/community"

async function getSignedInUser() {
  const session = await auth()
  const email = session?.user?.email?.trim()

  if (!email) {
    return null
  }

  return db.user.findUnique({
    where: { email },
  })
}

export async function createPostAction(formData: FormData) {
  const user = await getSignedInUser()
  if (!user) {
    redirect("/login")
  }

  await ensureDefaultCategories()

  const title = String(formData.get("title") ?? "").trim()
  const content = String(formData.get("content") ?? "").trim()
  const categorySlug = String(formData.get("categorySlug") ?? "").trim()

  if (!title || !content || !categorySlug) {
    throw new Error("제목, 본문, 카테고리를 모두 입력해 주세요.")
  }

  const category = await getCategoryBySlug(categorySlug)
  if (!category) {
    throw new Error("존재하지 않는 카테고리입니다.")
  }

  const post = await db.post.create({
    data: {
      title,
      content,
      categoryId: category.id,
      authorId: user.id,
    },
  })

  revalidatePath("/")
  revalidatePath(`/categories/${category.slug}`)

  redirect(`/posts/${post.id}`)
}

export async function createCommentAction(formData: FormData) {
  const user = await getSignedInUser()
  if (!user) {
    redirect("/login")
  }

  const postId = String(formData.get("postId") ?? "").trim()
  const content = String(formData.get("content") ?? "").trim()

  if (!postId || !content) {
    throw new Error("댓글 내용을 입력해 주세요.")
  }

  const post = await db.post.findUnique({
    where: { id: postId },
    select: {
      id: true,
      category: {
        select: {
          slug: true,
        },
      },
    },
  })

  if (!post) {
    throw new Error("게시글을 찾을 수 없습니다.")
  }

  await db.comment.create({
    data: {
      postId: post.id,
      authorId: user.id,
      content,
    },
  })

  revalidatePath("/")
  revalidatePath(`/categories/${post.category.slug}`)
  revalidatePath(`/posts/${post.id}`)

  redirect(`/posts/${post.id}#comments`)
}
