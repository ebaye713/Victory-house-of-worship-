import { Link } from 'react-router-dom';
import { ArrowLeft, Radio } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { BrandMark } from '../components/motion/BrandMark';

export default function NotFoundPage() {
  useDocumentMeta({
    title: 'Page Not Found',
    description: 'Return home to Victory House of Worship International.',
  });

  return (
    <section className="flex min-h-[78vh] flex-col items-center justify-center bg-[#070B14] px-6 pb-20 pt-32 text-center text-[#F7F5F0]">
      <BrandMark className="h-14 w-14 text-[#C9A45C]" />
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.26em] text-[#C9A45C]">
        404 · Page Not Found
      </p>
      <h1 className="mt-3 font-serif text-4xl font-medium md:text-6xl">
        Let&apos;s bring you <span className="italic text-[#E2C685]">home</span>.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A8B0C2]">
        The page you were looking for could not be found. You can head back to our
        homepage or step straight into the Watch Live theatre.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#C9A45C] px-7 py-3 text-sm font-bold text-[#070B14] hover:bg-[#E2C685]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return Home</span>
        </Link>
        <Link
          to="/live"
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#C9A45C]/45 px-6 py-3 text-sm font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
        >
          <Radio className="h-4 w-4" />
          <span>Watch Live</span>
        </Link>
      </div>
    </section>
  );
}
