import { NextResponse } from 'next/server';
import { sendSubscriptionConfirmationEmail } from '@/lib/mail';
import { addSignup } from '@/lib/emailSignups';
import { sameSite } from '@/lib/emailCodeGuard';
import { clientIp } from '@/lib/rateLimit';

/**
 * POST /api/subscribe { email, source? } — the footer newsletter and launch
 * waitlists ('fragrance-launch'). Saves the email (lib/emailSignups.js) so the
 * team can reach these people later. The newsletter welcome email goes out
 * only the first time an address joins the newsletter, so the form can't be
 * used to send repeated mail to someone else's inbox.
 */
export async function POST(request) {
  try {
    // Only our own pages may sign people up; anything else gets a quiet "ok"
    if (!sameSite(request)) return NextResponse.json({ message: 'Thanks for signing up.' }, { status: 200 });

    const body = await request.json().catch(() => ({}));
    const result = await addSignup({ email: body.email, source: body.source, ip: clientIp(request) });
    if (!result.ok) return NextResponse.json({ message: result.message }, { status: result.status });

    if (result.created && result.source === 'newsletter') {
      const sent = await sendSubscriptionConfirmationEmail(result.email);
      if (!sent?.success) console.error('Newsletter welcome email failed for a new sign-up');
    }

    const message = result.source === 'newsletter'
      ? 'You’re subscribed. Please check your inbox.'
      : 'You’re on the list. We’ll email you when it launches.';
    return NextResponse.json({ message, created: result.created }, { status: 200 });
  } catch (error) {
    console.error('Subscription API error:', error);
    return NextResponse.json({ message: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
