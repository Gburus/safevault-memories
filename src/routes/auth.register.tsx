import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthShell, SocialButtons } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/auth/register")({
  head: () => ({ meta: [{ title: "Create account — SafeVault Photos" }] }),
  component: Register,
});

const schema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(8, "At least 8 characters").max(128),
});
type FormValues = z.infer<typeof schema>;

function Register() {
  const nav = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema), defaultValues: { name: "", email: "", password: "" },
  });
  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 700));
    toast.success("Vault created");
    nav({ to: "/" });
  };
  return (
    <AuthShell
      title="Create your vault"
      subtitle="Start protecting your memories in under a minute."
      footer={<>Already a member? <Link to="/auth/login" className="text-primary font-medium hover:underline">Sign in</Link></>}
    >
      <SocialButtons />
      <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-widest text-muted-foreground">
        <div className="h-px flex-1 bg-border" /> or sign up with email <div className="h-px flex-1 bg-border" />
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" placeholder="Alex Morgan" {...register("name")} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" {...register("password")} />
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>
        <p className="text-xs text-muted-foreground">
          By creating an account you agree to our <a className="underline">Terms</a> and <a className="underline">Privacy Policy</a>.
        </p>
        <Button type="submit" disabled={isSubmitting} className="w-full h-11 rounded-full bg-gradient-primary text-white border-0 shadow-glow">
          {isSubmitting ? "Creating vault…" : "Create vault"}
        </Button>
      </form>
    </AuthShell>
  );
}
