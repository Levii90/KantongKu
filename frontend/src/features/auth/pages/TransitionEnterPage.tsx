import { useAuth } from '../hooks/useAuth';
import { EnterHero } from '../components/EnterHero';

export function TransitionEnterPage() {
  const { user } = useAuth();

  return (
    <EnterHero
      title={user?.name ? `HALO, ${user.name.toUpperCase()}` : 'KANTONGKU'}
      scrollHint="SCROLL UNTUK MASUK"
      tagline="Ruang kerja keuangan pribadi Anda telah siap."
      scrubDistance={1400}
      ctaHref="/dashboard"
      ctaLabel="Masuk ke Dashboard"
    />
  );
}
