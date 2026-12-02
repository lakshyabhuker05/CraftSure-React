import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { readCollection } from '@/lib/storage/jsonDb';
import { computePlatformAnalytics } from '@/lib/services/analyticsService';
import LandingExperience from '@/components/home/LandingExperience';

export const dynamic = 'force-dynamic';

export default function LandingPage() {
  ensureDatabaseSeeded();
  const analytics = computePlatformAnalytics();
  const products = readCollection('products').filter(
    (p) => p.verificationStatus === 'verified'
  );
  const artisans = readCollection('artisans');
  const giRecords = readCollection('giRecords');

  return (
    <LandingExperience
      initialProducts={products}
      initialArtisans={artisans}
      initialGiRecords={giRecords}
      initialAnalytics={analytics}
    />
  );
}
