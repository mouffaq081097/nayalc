import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { listSignups, SIGNUP_SOURCES } from '@/lib/emailSignups';

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

// GET /api/admin/subscribers?source=fragrance-launch[&format=csv] → email sign-ups (newsletter, launch lists)
export async function GET(request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;
  try {
    const params = new URL(request.url).searchParams;
    const source = params.get('source') || '';
    const data = await listSignups({ source });

    if (params.get('format') === 'csv') {
      const lines = [['Email', 'List', 'Signed up (Dubai)'].map(csvCell).join(',')];
      for (const s of data.signups) {
        const when = new Date(s.created_at).toLocaleString('en-GB', { timeZone: 'Asia/Dubai' });
        lines.push([s.email, SIGNUP_SOURCES[s.source] || s.source, when].map(csvCell).join(','));
      }
      return new NextResponse(lines.join('\r\n'), {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="email-signups${source ? `-${source}` : ''}.csv"`,
        },
      });
    }
    return NextResponse.json({ ...data, sources: SIGNUP_SOURCES });
  } catch (error) {
    console.error('Email sign-ups failed:', error);
    return NextResponse.json({ message: 'The sign-ups could not be loaded.', error: error.message }, { status: 500 });
  }
}
