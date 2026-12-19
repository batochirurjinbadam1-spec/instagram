"use client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { supabase } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

function UserIcon({ className = "" }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
        </svg>
    )
}

function NavButton({ onClick, icon, label }) {
    return (
        <button
            onClick={onClick}
            className="flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left text-[15px] font-medium text-neutral-400 transition hover:bg-neutral-900 hover:text-white"
        >
            {icon}
            <span>{label}</span>
        </button>
    )
}

export default function search_page(){
    const [searchInput,setSearchinput]= useState("")
    const [userid,setUserid]= useState("")
    const [users,setUsers]= useState([])
    const router= useRouter()
    useEffect(()=>{  
        const userId= localStorage.getItem("sb-unzctofvqctackhokxid-auth-token") 
        setUserid(userId)
         async function handlegetitems(){
    const{data,error}= await supabase.from("user_table").select("*").ilike('username', `%${searchInput}%`)
     setUsers(data)
     
 }
 handlegetitems()},[searchInput])
 console.log(users)
 function handleInputChange(event){
    setSearchinput(event.target.value)
 }
 function handleSearch(user){
if(!user?.id) return
router?.push(`/profile_page/${user.id}`)
 }

    const iconClass = "h-5 w-5"

    return(
        <div className="flex min-h-screen bg-black text-white">
            {/* Sidebar */}
            <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-neutral-900 bg-black px-4 py-8 md:flex">
                <img src="/instagram-logo.png" alt="instagram" className="mb-10 h-9 w-auto self-start px-2" />
                <nav className="flex flex-col gap-1">
                    <NavButton
                        onClick={()=>router.push("/instagram_page")}
                        label="home"
                        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={iconClass}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>}
                    />
                    <NavButton
                        onClick={()=>router.push("creating_story_page")}
                        label="create"
                        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={iconClass}><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M12 8v8M8 12h8" /></svg>}
                    />
                    <NavButton
                        onClick={()=>router.push(`/profile_page/${userid}`)}
                        label="profile"
                        icon={
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-black">
                                <UserIcon className="h-4 w-4" />
                            </span>
                        }
                    />
                </nav>
            </aside>

            {/* Main */}
            <main className="mx-auto w-full max-w-xl px-4 py-8">
                <div className="mb-6 flex items-center justify-between">
                    <button
                        onClick={()=>router.push("/instagram_page")}
                        className="flex items-center gap-2 rounded-full border border-neutral-800 bg-neutral-950 px-4 py-2 text-sm font-medium text-neutral-200 transition hover:border-neutral-600 hover:bg-neutral-900 hover:text-white"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M15 18l-6-6 6-6" /></svg>
                        Back
                    </button>
                    <h2 className="text-lg font-semibold tracking-tight">Search</h2>
                    <div className="w-[88px]" />
                </div>

                {/* Search input */}
                <div className="relative mb-6">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                    <input
                        placeholder="Search"
                        onChange={handleInputChange}
                        className="w-full rounded-2xl border border-neutral-800 bg-neutral-950 py-3 pl-11 pr-4 text-sm text-white placeholder-neutral-500 outline-none transition focus:border-white focus:bg-neutral-900"
                    />
                </div>

                {/* Results */}
                <div className="flex flex-col gap-2">
                    {users?.map((user)=>{
                        return(
                            <div key={user.id}>
                                <button
                                    onClick={()=>handleSearch(user)}
                                    className="flex w-full items-center gap-4 rounded-2xl border border-transparent bg-neutral-950 px-4 py-3 text-left transition hover:border-neutral-800 hover:bg-neutral-900"
                                >
                                    <Avatar className="h-12 w-12 border border-neutral-700 bg-white">
                                        <AvatarImage src={user.profile_url} className="object-cover" />
                                        <AvatarFallback className="bg-white text-black">
                                            <UserIcon className="h-6 w-6" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <h1 className="text-[15px] font-semibold text-white">{user.username}</h1>
                                </button>
                            </div>
                        )
                    })}
                    {users?.length === 0 && (
                        <p className="py-10 text-center text-sm text-neutral-500">No users found</p>
                    )}
                </div>
            </main>
        </div>
    )
}