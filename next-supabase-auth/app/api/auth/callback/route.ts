import { NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/server';

/**
 * Next.js Route Handler for receiving Supabase PKCE Authorization Code exchanges.
 * This runs on the server when a user clicks an email confirmation or OAuth link.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error) {
      const forwardedHost = request.headers.get('x-forwarded-host'); // client origin before proxy routers
      const isLocalEnv = process.env.NODE_ENV === 'development';
      
      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // Redirect to signin with error flags if authorization exchange breaks down
  const errorRedirect = new URL('/login', origin);
  errorRedirect.searchParams.set('auth_error', 'Invalid or expired authorization code exchange.');
  return NextResponse.redirect(errorRedirect.toString());
}
