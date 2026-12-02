import { notFound } from 'next/navigation';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { readCollection } from '@/lib/storage/jsonDb';
import CraftDetailView from '@/components/explore/CraftDetailView';

export const dynamic = 'force-dynamic';

export default async function CraftDetailPage({ params }) {
  ensureDatabaseSeeded();
  const { slug } = await params;

  const products = readCollection('products');
  const product = products.find((p) => p.slug === slug || p.id === slug);
  if (!product) notFound();

  const artisans = readCollection('artisans');
  const giRecords = readCollection('giRecords');
  const artisan = artisans.find((a) => a.id === product.artisanId) || null;
  const giRecord = giRecords.find((g) => g.id === product.giRecordId) || null;

  const similar = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.verificationStatus === 'verified' &&
        (p.category === product.category || p.state === product.state)
    )
    .slice(0, 3);

  return (
    <CraftDetailView
      product={product}
      artisan={artisan}
      giRecord={giRecord}
      similar={similar}
    />
  );
}
