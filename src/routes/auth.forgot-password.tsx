import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/auth/forgot-password")({
  head: () => ({ meta: [{ title: "Reset password — SafeVault Photos" }] }),
  component: Forgot,
});

const schema = z.object({ email: z.string().trim().email("Enter a valid email").max(255) });

function Forgot() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema), defaultValues: { email: "" },
  });
  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 600));
    setSent(true); toast.success("Check your email");
  };
  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="We'll send you a secure link to reset it."
      footer={<>Remembered it? <Link to="/auth/login" className="text-primary font-medium hover:underline">Sign in</Link></>}
    >
      {sent ? (
        <div className="rounded-2xl border p-5 flex items-start gap-3 bg-card">
          <CheckCircle2 className="h-5 w-5 text-[var(--success)] shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-medium">Email sent</div>
            <div className="text-sm text-muted-foreground">Follow the link we just sent to reset your password.</div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>
          <Button type="submit" disabled={isSubmitting} className="w-full h-11 rounded-full bg-gradient-primary text-white border-0 shadow-glow">
            {isSubmitting ? "Sending…" : "Send reset link"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
