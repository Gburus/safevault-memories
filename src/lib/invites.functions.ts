import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const tokenSchema = z.object({ token: z.string().trim().min(8).max(128) });

export const getInvitePreview = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => tokenSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: invite, error } = await supabaseAdmin
      .from("album_invitations")
      .select("id, role, status, expires_at, email, album_id, albums(name)")
      .eq("token", data.token)
      .maybeSingle();

    if (error) throw new Error("Could not load this invitation");
    if (!invite) return { found: false as const };

    const expired = new Date(invite.expires_at).getTime() < Date.now();
    return {
      found: true as const,
      albumName: (invite.albums as { name: string } | null)?.name ?? "Shared album",
      role: invite.role as "viewer" | "contributor",
      status: expired && invite.status === "pending" ? ("expired" as const) : invite.status,
      email: invite.email,
    };
  });

export const acceptInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => tokenSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: invite, error } = await supabaseAdmin
      .from("album_invitations")
      .select("id, album_id, role, status, expires_at, albums(name, owner_id)")
      .eq("token", data.token)
      .maybeSingle();

    if (error) throw new Error("Could not load this invitation");
    if (!invite) throw new Error("This invite link is not valid");
    if (invite.status === "revoked") throw new Error("This invite has been revoked");
    if (new Date(invite.expires_at).getTime() < Date.now()) {
      await supabaseAdmin.from("album_invitations").update({ status: "expired" }).eq("id", invite.id);
      throw new Error("This invite link has expired");
    }

    const album = invite.albums as { name: string; owner_id: string } | null;
    const albumName = album?.name ?? "Shared album";

    if (album?.owner_id === context.userId) {
      return { albumId: invite.album_id, albumName, alreadyOwner: true as const };
    }

    const email = (context.claims as { email?: string } | null)?.email ?? null;

    const { error: memberError } = await supabaseAdmin.from("album_members").upsert(
      {
        album_id: invite.album_id,
        user_id: context.userId,
        role: invite.role,
        invited_email: email,
      },
      { onConflict: "album_id,user_id" },
    );
    if (memberError) throw new Error("Could not join this album");

    await supabaseAdmin
      .from("album_invitations")
      .update({ status: "accepted", accepted_by: context.userId, accepted_at: new Date().toISOString() })
      .eq("id", invite.id);
    await supabaseAdmin.from("albums").update({ is_shared: true }).eq("id", invite.album_id);

    return { albumId: invite.album_id, albumName, alreadyOwner: false as const };
  });
