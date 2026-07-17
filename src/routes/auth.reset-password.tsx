import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/auth/reset-password")({
  head: () => ({ meta: [{ title: "Set new password — SafeVault Photos" }] }),
  component: Reset,
});

const schema = z.object({
  password: z.string().min(8, "At least 8 characters").max(128),
  confirm: z.string().min(8).max(128),
}).refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords don't match" });

function Reset() {
  const nav = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema), defaultValues: { password: "", confirm: "" },
  });
  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 600));
    toast.success("Password updated");
    nav({ to: "/auth/login" });
  };
  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password you haven't used before."
      footer={<>Back to <Link to="/auth/login" className="text-primary font-medium hover:underline">sign in</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <Input id="password" type="password" autoComplete="new-password" {...register("password")} />
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Confirm password</Label>
          <Input id="confirm" type="password" autoComplete="new-password" {...register("confirm")} />
          {errors.confirm && <p className="text-xs text-destructive">{errors.confirm.message}</p>}
        </div>
        <Button type="submit" disabled={isSubmitting} className="w-full h-11 rounded-full bg-gradient-primary text-white border-0 shadow-glow">
          {isSubmitting ? "Saving…" : "Update password"}
        </Button>
      </form>
    </AuthShell>
  );
}
