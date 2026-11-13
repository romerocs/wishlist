import { notFound } from 'next/navigation';
import LayoutCenter from '@/components/LayoutCenter';
import ListView from '@/components/ListView';
import supabase from '@/utilities/supabase';

export const dynamic = 'force-dynamic';

export default async function ListPage({ params }: { params: Promise<{ list: string }> }) {
  const { list: id } = await params;

  const { data: list } = await supabase
    .from('lists')
    .select(`
        *,
        list_items ( * )
        `)
    .limit(1)
    .eq('id', id)
    .single();

  if (!list) notFound();

  return (
    <div style={{ marginBottom: 'var(--s12)' }}>
      <LayoutCenter maxWidth="var(--bp-40)">
        <ListView list_id={Number(id)} list={list} list_items={list.list_items} />
      </LayoutCenter>
    </div>
  );
}
