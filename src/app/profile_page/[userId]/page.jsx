"use client"

import { EditProfileDialog } from "./_components/EditProfileDialog"
import { supabase } from "@/lib/supabase/client"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { formatDistanceToNowStrict } from "date-fns"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export default function ProfilePage() {
  const [userAbout, setUserAbout] = useState(null)
  const [currentUserid, setCurrentUserid] = useState(null)
  const [followers, setFollowers] = useState([])
  const [followingUserid, setFollowing] = useState([])
  const [boolean, setBoolean] = useState(false)
  const [isOpen,setIsOpen]= useState(false)
  const router = useRouter()
  const params = useParams()
  const user_id = params.userId

  async function fetchprofileAbout() {
    if (!user_id) return
    const { data, error } = await supabase
      .from("user_table")
      .select("*, posts(*)")
      .eq("id", user_id)

    if (!error) setUserAbout(data)
  }

  async function getCurrentUserid() {
    const { data } = await supabase.auth.getUser()
    setCurrentUserid(data.user?.id ?? null)
  }

  async function getFollows() {
    if (!user_id) return
    const { data, error } = await supabase
      .from("follow")
      .select("followingUserid, followedUserid")
      .or(`followingUserid.eq.${user_id},followedUserid.eq.${user_id}`)

    if (!error && data) {
      setFollowers(data.filter((f) => f.followedUserid === user_id))
      setFollowing(data.filter((f) => f.followingUserid === user_id))
    }
  }

  useEffect(() => {
    getCurrentUserid()
    fetchprofileAbout()
    getFollows()
  }, [user_id])

  const isMe = currentUserid === user_id
  const amIFollowing = followers.some((f) => f.followingUserid === currentUserid)

  async function toggleFollow() {
    if (!currentUserid) return
    if (amIFollowing) {
      await supabase
        .from("follow")
        .delete()
        .eq("followedUserid", user_id)
        .eq("followingUserid", currentUserid)
    } else {
      await supabase
        .from("follow")
        .insert({ followingUserid: currentUserid, followedUserid: user_id })
    }
    getFollows()
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push("/login_page")
  }

  function handleEdit() {
    setIsOpen((prev) => !prev)
  }

  const currentUserProfile = userAbout?.[0] ?? null
console.log(userAbout?.username)
  return (
    <div className="min-h-screen bg-black text-white antialiased selection:bg-white selection:text-black">
      {/* Upper bar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img src="/instagram-logo.png" alt="instagram logo" className="h-8 w-8" />
            <h1 className="text-2xl font-semibold tracking-tight">instagram</h1>
          </div>

          <div className="flex items-center gap-2">
            {isMe && (
 <div>
                <Button
                  onClick={handleEdit}
                  variant="outline"
                  className="h-9 rounded-full border border-white/30 bg-black px-4 text-sm font-medium text-white hover:border-white hover:bg-white hover:text-black"
                >
                  Edit Profile
                </Button>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="h-9 rounded-full border border-red-500/40 bg-black px-4 text-sm font-medium text-red-400 hover:border-red-500 hover:bg-red-500 hover:text-white"
                >
                  Log out
                </Button>
            </div>
            )}

            <Button
              onClick={() => router.back()}
              variant="outline"
              className="h-9 rounded-full border border-white/30 bg-black px-5 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              <span aria-hidden="true">←</span> Back
            </Button>
          </div>
        </div>
      </header>



      <main className="mx-auto w-full max-w-4xl px-4 py-10 md:py-14">
        {userAbout?.map((user) => (
          <div key={user.id}>
            {/* Profile info */}
            <section className="flex flex-col items-center gap-8 rounded-3xl border border-white/10 bg-zinc-950 p-6 sm:flex-row sm:items-start sm:gap-14 sm:p-10">
              <Avatar className="h-28 w-28 shrink-0 bg-white ring-2 ring-white/30 ring-offset-4 ring-offset-zinc-950 sm:h-36 sm:w-36">
                <AvatarImage src={user.profile_url} alt="profile image" className="bg-white object-cover" />
                <AvatarFallback className="bg-white text-4xl font-semibold text-black">
                  {user.username?.[0]?.toUpperCase() ?? "U"}
                </AvatarFallback>
              </Avatar>

              <div className="flex w-full flex-1 flex-col items-center gap-6 text-center sm:items-start sm:text-left">
                <div className="flex w-full flex-col items-center gap-4 sm:flex-row sm:justify-between sm:gap-6">
                  <h1 className="text-3xl font-bold tracking-tight">{user.username}</h1>
                  {!isMe && (
                    <Button
                      onClick={toggleFollow}
                      className={
                        amIFollowing
                          ? "h-10 min-w-32 rounded-full border border-white bg-black px-8 text-sm font-semibold text-white shadow-none transition-all duration-200 hover:bg-white hover:text-black active:scale-95"
                          : "h-10 min-w-32 rounded-full border border-white bg-white px-8 text-sm font-semibold text-black shadow-none transition-all duration-200 hover:bg-black hover:text-white active:scale-95"
                      }
                    >
                      {amIFollowing ? "Followed" : "Follow"}
                    </Button>
                  )}
                </div>

                {/* Stats */}
                <div className="grid w-full max-w-md grid-cols-3 divide-x divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-black">
                  <div className="flex flex-col items-center py-3">
                    <span className="text-lg font-bold text-white">{user.posts?.length ?? 0}</span>
                    <span className="text-xs uppercase tracking-wider text-zinc-500">posts</span>
                  </div>
                  <div className="flex flex-col items-center py-3">
                    <span className="text-lg font-bold text-white">{followers.length}</span>
                    <span className="text-xs uppercase tracking-wider text-zinc-500">followers</span>
                  </div>
                  <div className="flex flex-col items-center py-3">
                    <span className="text-lg font-bold text-white">{followingUserid.length}</span>
                    <span className="text-xs uppercase tracking-wider text-zinc-500">following</span>
                  </div>
                </div>

                {user.bio && (
                  <p className="max-w-md whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                    {user.bio}
                  </p>
                )}
              </div>
            </section>

            <div className="my-10 flex items-center gap-4">
              <Separator className="flex-1 bg-white/10" />
              <span className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
                Posts
              </span>
              <Separator className="flex-1 bg-white/10" />
            </div>

            {/* Posts grid */}
            {user.posts?.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-white/15 bg-zinc-950 py-24 text-center">
                <p className="text-xl font-semibold">No posts yet</p>
                <p className="text-sm text-zinc-500">When this user shares photos, they will appear here.</p>
              </div>
            ) : (
              <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-4">
                {user.posts?.map((post) => (
                  <Card
                    key={post.id}
                    className="group relative aspect-square cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 p-0 shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:border-white/50"
                    onClick={() => router.push(`/comment_page/${post.id}`)}
                  >
                    <img
                      src={post.image_url}
                      alt="post image"
                      loading="lazy"
                      className="h-full w-full bg-zinc-900 object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 translate-y-1 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-3 pb-2.5 pt-10 opacity-90 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <h1 className="text-xs font-medium text-white/90">
                        {post.created_at && formatDistanceToNowStrict(post.created_at, { addSuffix: true })}
                      </h1>
                    </div>   
                     
                  </Card> 
              
                ))}
              </section>
            )}
          </div>
        ))}
        {currentUserProfile &&(
                <EditProfileDialog
  isOpen={isOpen}
  editDialog={handleEdit}
  userId={user_id}
  username={currentUserProfile?.username}
  bio={currentUserProfile?.bio}
  nickname={currentUserProfile?.nickname}
/>
        )}


      </main>
    </div>
  )
}
