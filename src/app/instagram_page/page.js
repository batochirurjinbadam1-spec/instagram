"use client"
import { supabase } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { formatDistanceToNowStrict } from "date-fns"
import { useCallback, useEffect, useRef, useState } from "react"
import { Home, Search, PlusSquare, Heart, MessageCircle, Send, Bookmark } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"

// helpers: tolerate slightly different column names in your tables
const userKey = (u) => u?.userid ?? u?.id
const postOwnerId = (p) => p?.userid ?? p?.user_id ?? p?.user_table?.id
const userAvatar = (u) => u?.profile?.picture ?? u?.profile_picture ?? u?.avatar_url ?? "/profile.png"

export default function HomePage() {
  const router = useRouter()
  const [posts, setPosts] = useState([])
  const [me, setMe] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [currentId, setCurrentId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState("home")
  const [saved, setSaved] = useState({})
  const pendingLikes = useRef(new Set()) // blocks double-clicks while a like request is running

  useEffect(() => {
    async function load() {
      try {
        // who is logged in
        const { data: authData } = await supabase.auth.getUser()
        const uid = authData.user?.id ?? null
        setCurrentId(uid)

        // posts (newest first, owner joined) + current user + a few suggestions
        const postsQuery = supabase
          .from("posts")
          .select("*, comments(count), like(user_id), user_table(*)")
          .order("created_at", { ascending: false })

        const meQuery = uid
          ? supabase.from("user_table").select("*").eq("id", uid).maybeSingle()
          : Promise.resolve({ data: null })

        let suggestionsQuery = supabase.from("user_table").select("*").limit(5)
        if (uid) suggestionsQuery = suggestionsQuery.neq("id", uid)

        const [postRes, meRes, sugRes] = await Promise.all([postsQuery, meQuery, suggestionsQuery])

        if (postRes.error) console.log("posts error:", postRes.error.message)
        if (sugRes.error) console.log("user_table error:", sugRes.error.message)

        setPosts(postRes.data ?? [])
        setMe(meRes.data ?? null)
        setSuggestions(sugRes.data ?? [])
      } catch (err) {
        console.log("load error:", err?.message ?? err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const navItems = [
    { key: "home", label: "Home", icon: Home, onClick: () => setActive("home") },
    { key: "search", label: "Search", icon: Search, onClick: () => router.push("/search_page") },
    { key: "create", label: "Create", icon: PlusSquare, onClick: () => router.push("/creating_story_page") },
  ]

  function goToProfile(userId) {
    if (!userId) return
    router.push(`/profile_page/${userId}`)
  }

  function handleComment(post) {
    if (!post?.id) return
    router.push(`/comment_page/${post.id}`)
  }

  // update only the one post's likes in local state -> no reload, no flicker
  const setPostLikes = useCallback((postId, updater) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, like: updater(p.like ?? []) } : p))
    )
  }, [])

  async function toggleLike(postId, postLikes = []) {
    if (!currentId || pendingLikes.current.has(postId)) return
    pendingLikes.current.add(postId)

    const isLiked = postLikes.some((l) => l.user_id === currentId)

    // optimistic update: UI changes instantly
    if (isLiked) {
      setPostLikes(postId, (likes) => likes.filter((l) => l.user_id !== currentId))
    } else {
      setPostLikes(postId, (likes) => [...likes, { user_id: currentId }])
    }

    try {
      const { error } = isLiked
        ? await supabase.from("like").delete().eq("user_id", currentId).eq("post_id", postId)
        : await supabase.from("like").insert({ post_id: postId, user_id: currentId })

      // if the request failed, put things back the way they were
      if (error) throw error
    } catch (error) {
      console.log("like error:", error?.message ?? error)
      if (isLiked) {
        setPostLikes(postId, (likes) => [...likes, { user_id: currentId }])
      } else {
        setPostLikes(postId, (likes) => likes.filter((l) => l.user_id !== currentId))
      }
    } finally {
      pendingLikes.current.delete(postId)
    }
  }

  // shared style bits
  const navBtn =
    "h-12 justify-center gap-4 rounded-xl text-base text-white transition-all duration-200 hover:bg-white/10 hover:text-white xl:justify-start"
  const iconBtn =
    "rounded-full text-white transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-90"
  const countBtn = "h-10 w-auto gap-1.5 px-3"
  const whiteAvatar = "bg-white ring-2 ring-white"
  const whiteFallback = "bg-white font-semibold text-black"

  return (
    <div className="flex min-h-screen bg-black text-white antialiased">
      {/* ===== Left sidebar (desktop / tablet) ===== */}
      <aside className="sticky top-0 hidden h-screen w-20 shrink-0 flex-col border-r border-white/10 bg-black px-3 py-6 md:flex xl:w-64 xl:px-5">
        <div className="mb-8 flex items-center gap-3 px-3">
          <img src="/instagram-logo.png" alt="instagram logo" className="h-8 w-8" />
          <span className="hidden text-2xl font-semibold tracking-tight xl:block">Instagram</span>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map(({ key, label, icon: Icon, onClick }) => (
            <Button
              key={key}
              variant="ghost"
              onClick={onClick}
              className={`${navBtn} ${active === key ? "bg-white/10" : ""}`}
            >
              <Icon className="h-6 w-6" strokeWidth={active === key ? 2.5 : 1.8} />
              <span className={`hidden xl:block ${active === key ? "font-semibold" : "font-normal"}`}>
                {label}
              </span>
            </Button>
          ))}

          <Button
            variant="ghost"
            disabled={!currentId}
            onClick={() => goToProfile(currentId)}
            aria-label="Profile"
            className={navBtn}
          >
            <Avatar className={`h-6 w-6 ${whiteAvatar}`}>
              <AvatarImage src={userAvatar(me)} alt="profile" className="bg-white object-cover" />
              <AvatarFallback className={whiteFallback}>
                {me?.username?.[0]?.toUpperCase() ?? "U"}
              </AvatarFallback>
            </Avatar>
            <span className="hidden font-normal xl:block">Profile</span>
          </Button>
        </nav>
      </aside>

      {/* ===== Center feed ===== */}
      <main className="flex flex-1 flex-col items-center">
        {/* mobile top bar */}
        <header className="sticky top-0 z-20 flex w-full items-center gap-2 border-b border-white/10 bg-black/80 px-4 py-3 backdrop-blur md:hidden">
          <img src="/instagram-logo.png" alt="instagram logo" className="h-7 w-7" />
          <span className="text-xl font-semibold tracking-tight">Instagram</span>
        </header>

        <div className="w-full max-w-[470px] space-y-6 px-3 pb-24 pt-6 md:pb-10 md:pt-8">
          {loading &&
            [1, 2].map((n) => (
              <Card
                key={n}
                className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-none"
              >
                <div className="flex items-center gap-3 p-4">
                  <Skeleton className="h-10 w-10 rounded-full bg-zinc-800" />
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-28 bg-zinc-800" />
                    <Skeleton className="h-3 w-16 bg-zinc-800" />
                  </div>
                </div>
                <Skeleton className="aspect-square w-full rounded-none bg-zinc-800" />
                <div className="space-y-2 p-4">
                  <Skeleton className="h-3 w-24 bg-zinc-800" />
                  <Skeleton className="h-3 w-48 bg-zinc-800" />
                </div>
              </Card>
            ))}

          {!loading && posts.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-zinc-950 py-24 text-center">
              <div className="rounded-full border-2 border-white/70 p-4">
                <PlusSquare className="h-8 w-8" />
              </div>
              <p className="text-xl font-semibold">No posts yet</p>
              <p className="text-sm text-zinc-400">Share your first photo to get started.</p>
              <Button
                className="mt-2 rounded-full bg-white px-6 font-semibold text-black hover:bg-zinc-200"
                onClick={() => router.push("/creating_story_page")}
              >
                Create post
              </Button>
            </div>
          )}

          {posts.map((post, index) => {
            const owner = post.user_table
            const ownerId = postOwnerId(post)
            const id = post.id ?? index
            const likes = post.like ?? []
            const isLiked = likes.some((l) => l.user_id === currentId)
            const commentCount = post.comments?.[0]?.count ?? 0

            return (
              <Card
                key={id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 text-white shadow-none transition-colors duration-200 hover:border-white/20"
              >
                {/* post header */}
                <div className="flex items-center gap-3 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => goToProfile(ownerId)}
                    className="flex items-center gap-3 text-left"
                  >
                    <Avatar className={`h-9 w-9 ${whiteAvatar}`}>
                      <AvatarImage src={userAvatar(owner)} alt="avatar" className="bg-white object-cover" />
                      <AvatarFallback className={whiteFallback}>
                        {owner?.username?.[0]?.toUpperCase() ?? "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col leading-tight">
                      <span className="text-sm font-semibold">{owner?.username ?? "User"}</span>
                      <span className="text-xs text-zinc-500">
                        {post.created_at &&
                          formatDistanceToNowStrict(new Date(post.created_at), { addSuffix: true })}
                      </span>
                    </div>
                  </button>
                </div>

                {/* image */}
                <img
                  src={post.image_url}
                  alt={post.caption ?? "post"}
                  className="max-h-[600px] w-full bg-zinc-900 object-cover"
                  loading="lazy"
                />

                {/* actions */}
                <div className="flex items-center gap-1 px-2 pt-2">
                  <Button
                    variant="ghost"
                    className={`${iconBtn} ${countBtn}`}
                    onClick={() => toggleLike(post.id, likes)}
                    aria-label={isLiked ? "Unlike" : "Like"}
                    aria-pressed={isLiked}
                  >
                    <Heart
                      className={`h-6 w-6 transition-transform duration-200 ${isLiked ? "scale-110 text-red-500" : "scale-100"}`}
                      fill={isLiked ? "red" : "none"}
                    />
                    <span className="min-w-[1ch] text-sm font-medium tabular-nums">{likes.length}</span>
                  </Button>

                  <Button
                    variant="ghost"
                    className={`${iconBtn} ${countBtn}`}
                    onClick={() => handleComment(post)}
                    aria-label="Comments"
                  >
                    <MessageCircle className="h-6 w-6" />
                    <span className="min-w-[1ch] text-sm font-medium tabular-nums">{commentCount}</span>
                  </Button>

                  <Button variant="ghost" size="icon" className={iconBtn} aria-label="Share">
                    <Send className="h-6 w-6" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    className={`ml-auto ${iconBtn}`}
                    onClick={() => setSaved((s) => ({ ...s, [id]: !s[id] }))}
                    aria-label="Save"
                  >
                    <Bookmark className={`h-6 w-6 ${saved[id] ? "fill-white" : ""}`} />
                  </Button>
                </div>

                {/* caption */}
                {post.caption && (
                  <p className="px-4 pb-4 pt-1 text-sm leading-relaxed text-zinc-300">
                    <span className="mr-2 font-semibold text-white">{owner?.username ?? "user"}</span>
                    {post.caption}
                  </p>
                )}
              </Card>
            )
          })}
        </div>
      </main>

      {/* ===== Right panel ===== */}
      <aside className="sticky top-0 hidden h-screen w-80 shrink-0 px-6 py-8 xl:block">
        <div className="flex items-center gap-3">
          <Avatar className={`h-12 w-12 ${whiteAvatar}`}>
            <AvatarImage src={userAvatar(me)} alt="me" className="bg-white object-cover" />
            <AvatarFallback className={whiteFallback}>
              {me?.username?.[0]?.toUpperCase() ?? "U"}
            </AvatarFallback>
          </Avatar>
          <div className="leading-tight">
            <p className="text-sm font-semibold">{me?.username ?? "Your account"}</p>
            <p className="text-xs text-zinc-500">Welcome back</p>
          </div>
        </div>

        <Separator className="my-6 bg-white/10" />

        <p className="mb-4 text-sm font-semibold text-zinc-400">Suggested for you</p>
        <div className="space-y-4">
          {suggestions.length === 0 && <p className="text-sm text-zinc-500">No suggestions yet.</p>}
          {suggestions.map((u) => (
            <button
              type="button"
              key={userKey(u)}
              onClick={() => goToProfile(userKey(u))}
              className="flex w-full items-center gap-3 text-left"
            >
              <Avatar className={`h-10 w-10 ${whiteAvatar}`}>
                <AvatarImage src={userAvatar(u)} alt="avatar" className="bg-white object-cover" />
                <AvatarFallback className={whiteFallback}>
                  {u?.username?.[0]?.toUpperCase() ?? "U"}
                </AvatarFallback>
              </Avatar>
              <span className="flex-1 truncate text-sm font-semibold">{u?.username}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* ===== Bottom nav (mobile) ===== */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-white/10 bg-black/90 py-2 backdrop-blur md:hidden">
        {navItems.map(({ key, label, icon: Icon, onClick }) => (
          <Button
            key={key}
            variant="ghost"
            size="icon"
            onClick={onClick}
            aria-label={label}
            className="text-white hover:bg-white/10 hover:text-white"
          >
            <Icon className="h-6 w-6" strokeWidth={active === key ? 2.5 : 1.8} />
          </Button>
        ))}
        <Button
          variant="ghost"
          size="icon"
          disabled={!currentId}
          onClick={() => goToProfile(currentId)}
          aria-label="Profile"
          className="hover:bg-white/10"
        >
          <Avatar className={`h-6 w-6 ${whiteAvatar}`}>
            <AvatarImage src={userAvatar(me)} alt="profile" className="bg-white object-cover" />
            <AvatarFallback className={whiteFallback}>
              {me?.username?.[0]?.toUpperCase() ?? "U"}
            </AvatarFallback>
          </Avatar>
        </Button>
      </nav>
    </div>
  )
}