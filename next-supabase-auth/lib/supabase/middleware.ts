import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Updates the user's Auth session inside the Next.js middleware chain.
 * This is crucial to refresh the Supabase access token when a user scrolls or interacts,
 * keeping custom cookie sessions active and accurate.
 */
export async function updateSession(request: NextRequest) {
  // Create an initial response object to set mutated cookies back to the user
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return { response, user: null };
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        // Set cookies on the original request so downstream handlers get fresh values
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        
        // Create an updated response with refreshed cookie state
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });

        // Write cookies onto the response headers to send back to the clients
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Call getUser to safely verify authentication status.
  // Using `supabase.auth.getUser()` is a production security best practice over `getSession()`
  // as it securely re-validates the session signature against the database authorization keys.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { response, user };
}
