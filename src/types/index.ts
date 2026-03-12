export type Plan = "free" | "starter" | "pro";

export interface Profile {
  id: string;
  email: string;
  plan: Plan;
  smtp_host: string | null;
  smtp_port: number | null;
  smtp_user: string | null;
  smtp_pass: string | null;
  smtp_from: string | null;
  created_at: string;
}

export interface Form {
  id: string;
  user_id: string;
  name: string;
  allowed_domains: string[];
  redirect_url: string | null;
  email_notify: boolean;
  created_at: string;
}

export interface Submission {
  id: string;
  form_id: string;
  data: Record<string, string>;
  ip_hash: string | null;
  created_at: string;
}