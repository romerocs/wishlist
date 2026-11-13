import ListMenu from '@/components/ListMenu';
import LayoutCenter from '@/components/LayoutCenter';
import supabase from '@/utilities/supabase';

// Per-request render, like the old Astro SSR output.
export const dynamic = 'force-dynamic';

export default async function Home() {
  const { data: lists } = await supabase.from('lists').select(`
        *,
        list_items ( * )
        `);

  return (
    <LayoutCenter maxWidth="var(--bp-40)">
      <ListMenu lists_server_side={lists ?? []} />
    </LayoutCenter>
  );
}
