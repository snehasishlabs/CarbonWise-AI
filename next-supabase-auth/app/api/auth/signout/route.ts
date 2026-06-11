import { NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/server';

/**
 * Server-Side Signout Route Handler for Next.js 15.
 * Invalidates the cookie session with Supabase and redirects the client to the login screen.
 */
export async function POST(request: Request) {
  const supabase = await createClient();

  // Verify if a session currently exists before requesting signout
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await supabase.auth.signOut();
  }

  const { origin } = new URL(request.url);
  const redirectResponse = NextResponse.redirect(new URL('/login', origin), {
    status: 302,
  });

  return redirectResponse;
}
