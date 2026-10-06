import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Magic-link landing. Handles both link styles:
//  - ?token_hash=…&type=email  (works even if the link is opened in another browser)
//  - ?code=…                    (Supabase's default PKCE link; same browser only)
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const code = url.searchParams.get("code");
  const supabase = await createClient();

  let ok = false;
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  // "/" works out where the user is in setup and sends them there.
  return NextResponse.redirect(new URL(ok ? "/start" : "/onboarding/check-inbox?error=link", url.origin));
}
