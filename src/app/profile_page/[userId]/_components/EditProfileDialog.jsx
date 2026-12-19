"use client"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase/client"
import { useState } from "react"
import toast from "react-hot-toast"

export const EditProfileDialog = ({ isOpen, editDialog, username, bio, nickname, userId }) => {
  const [userInfo, setUserInfo] = useState({
    username: username ?? "",
    bio: bio ?? "",
    nickname: nickname ?? "",
  })
  const [saving, setSaving] = useState(false)

  function handleUserInfo(e) {
    const { name, value } = e.target
    setUserInfo((prev) => ({ ...prev, [name]: value }))
  }

  async function handleEditPush() {
    setSaving(true)
    const { data, error } = await supabase
      .from("user_table")
      .update({
        username: userInfo.username,
        bio: userInfo.bio,
        nickname: userInfo.nickname,
      })
      .eq("id", userId)
      .select()

    setSaving(false)

    if (error || !data?.length) {
      toast.error("Try again")
    } else {
      toast.success("Edited profile")
      editDialog()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) editDialog() }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="space-y-1.5">
          <DialogTitle className="text-xl font-semibold tracking-tight">
            Edit profile
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Update your username, nickname and bio.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              name="username"
              placeholder="Username"
              value={userInfo.username}
              onChange={handleUserInfo}
              autoComplete="off"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="nickname">Nickname</Label>
            <Input
              id="nickname"
              name="nickname"
              placeholder="Nickname"
              value={userInfo.nickname}
              onChange={handleUserInfo}
              autoComplete="off"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="bio">Bio</Label>
            <Input
              id="bio"
              name="bio"
              placeholder="Bio"
              value={userInfo.bio}
              onChange={handleUserInfo}
              autoComplete="off"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" onClick={handleEditPush} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}