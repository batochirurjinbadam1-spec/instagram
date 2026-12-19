"use client";

import { supabase } from "@/lib/supabase/client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function MyComponent() {
  const [content, setContent] = useState("");
  const router = useRouter();
  const [aboutcom, setAboutcom] = useState([]);
  const params = useParams();
  const post_Id = params.postId;

  async function handlePushComments() {
    const { data, error } = await supabase
      .from("comments")
      .insert({ content: content, post_id: post_Id });
  }

  useEffect(() => {
    async function fetchComments() {
      const { data, error } = await supabase
        .from("comments")
        .select("*, user_table(*)")
        .eq("post_id", post_Id);
      setAboutcom(data);
      console.log(data, "data");
    }
    fetchComments();
  }, []);

  function image() {
    aboutcom.profile_url === "";
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-white/10 bg-black/80 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center px-2 py-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/10 hover:text-white"
            onClick={() => router.push("/instagram_page")}
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back
          </Button>
          <h1 className="absolute left-1/2 -translate-x-1/2 text-base font-semibold tracking-tight">
            Comments
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-xl space-y-6 px-4 py-6">
        {/* Add comment */}
        <div className="flex items-center gap-2">
          <Input
            className="h-10 flex-1 rounded-full border-white/20 bg-zinc-900 px-4 text-sm text-white placeholder:text-zinc-500 focus-visible:border-white focus-visible:ring-1 focus-visible:ring-white"
            placeholder="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <Button
            className="h-10 rounded-full bg-white px-5 text-sm font-semibold text-black hover:bg-zinc-200"
            onClick={handlePushComments}
          >
            Done
          </Button>
        </div>

        {/* Comments list */}
        <div className="space-y-3">
          {aboutcom.map((about) => {
            return (
              <div
                key={about.id}
                className="rounded-xl border border-white/10 bg-zinc-950 p-4 transition hover:border-white/20"
              >
                <div className="flex items-center gap-3">
                  {image ? (
                    <img
                      src="/profile.png"
                      className="h-9 w-9 shrink-0 rounded-full bg-white object-cover ring-2 ring-white"
                    />
                  ) : (
                    <img
                      src={`${about.user_table.profile_url}`}
                      className="h-9 w-9 shrink-0 rounded-full bg-white object-cover ring-2 ring-white"
                    />
                  )}

                  <div className="flex min-w-0 flex-1 items-baseline gap-2">
                    <h1 className="truncate text-sm font-semibold text-white">
                      {about.user_table.username}
                    </h1>
                    <p className="shrink-0 text-xs text-zinc-500">
                      {about.created_at &&
                        formatDistanceToNowStrict(about.created_at, {
                          addSuffix: true,
                        })}
                    </p>
                  </div>
                </div>

                <p className="mt-2 break-words pl-12 text-sm leading-relaxed text-zinc-300">
                  {about.content}
                </p>
              </div>
            );
          })}
        </div>

        {aboutcom.length === 0 && (
          <p className="py-12 text-center text-sm text-zinc-500">
            No comments yet
          </p>
        )}
      </div>
    </div>
  );
}