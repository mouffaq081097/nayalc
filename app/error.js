'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import NotFoundContent from './components/NotFoundContent';

const PILL = 'inline-flex items-center justify-center h-11 px-6 rounded-full border-[1.5px] text-[13px] font-semibold transition-colors';

// A page crashed while rendering: say so plainly, offer a retry, keep the shop around it
export default function Error({ error, reset }) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <NotFoundContent
      title="Something went wrong"
      text="This page didn’t load properly. Please try again — your bag is safe."
      actions={(
        <>
          <button type="button" onClick={() => reset()} className={`${PILL} border-[#111114] bg-[#111114] text-white hover:bg-[#2a2a31]`}>Try again</button>
          <Link href="/" className={`${PILL} border-[#111114] text-[#111114] hover:bg-[#111114] hover:text-white`}>Go to the homepage</Link>
        </>
      )}
    />
  );
}
