import { useEffect, useState } from 'react';
import { School } from 'lucide-react';

const DEFAULT_CAMPUS_FALLBACK =
  '/src/assets/images/school_campus_fallback_1798639706060.jpg';

interface SchoolPhotoProps {
  primaryUrl: string;
  fallbackUrl: string;
  alt: string;
  className?: string;
}

export function SchoolPhoto({
  primaryUrl,
  fallbackUrl,
  alt,
  className = 'h-full w-full object-cover',
}: SchoolPhotoProps) {
  const candidates = [primaryUrl, fallbackUrl, DEFAULT_CAMPUS_FALLBACK].filter(
    (u, idx, arr) => Boolean(u) && arr.indexOf(u) === idx
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setAttempt(0);
  }, [primaryUrl, fallbackUrl]);

  const currentSrc = candidates[Math.min(attempt, candidates.length - 1)];

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      className={className}
      onError={() => {
        setAttempt((prev) => (prev < candidates.length - 1 ? prev + 1 : prev));
      }}
    />
  );
}

interface SchoolLogoProps {
  primaryUrl: string;
  fallbackUrl: string;
  schoolName: string;
  schoolCode: string;
}

export function SchoolLogo({
  primaryUrl,
  fallbackUrl,
  schoolName,
  schoolCode,
}: SchoolLogoProps) {
  const isPhanThanhTaiMissing =
    schoolCode.trim().toUpperCase() === 'THPT011' && !primaryUrl && !fallbackUrl;
  const candidates = [primaryUrl, fallbackUrl].filter(
    (u, idx, arr) => Boolean(u) && arr.indexOf(u) === idx
  );
  const [attempt, setAttempt] = useState(0);
  const [failedAll, setFailedAll] = useState(
    isPhanThanhTaiMissing || candidates.length === 0
  );

  useEffect(() => {
    setAttempt(0);
    setFailedAll(isPhanThanhTaiMissing || candidates.length === 0);
  }, [primaryUrl, fallbackUrl, isPhanThanhTaiMissing, candidates.length]);

  if (failedAll || candidates.length === 0) {
    return (
      <span
        className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#1D63ED] shadow-md"
        aria-hidden="true"
      >
        <School className="h-5 w-5" />
      </span>
    );
  }

  return (
    <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white p-0.5 shadow-md">
      <img
        src={candidates[attempt]}
        alt={`Logo ${schoolName}`}
        referrerPolicy="no-referrer"
        className="h-full w-full rounded-full object-contain"
        onError={() => {
          if (attempt < candidates.length - 1) {
            setAttempt((prev) => prev + 1);
          } else {
            setFailedAll(true);
          }
        }}
      />
    </span>
  );
}
