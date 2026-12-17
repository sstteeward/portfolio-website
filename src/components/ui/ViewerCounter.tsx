import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export default function ViewerCounter() {
  const [activeViewers, setActiveViewers] = useState<number>(1);
  const [totalViews, setTotalViews] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    async function handleDatabaseViewCount() {
      if (!supabase) {
        // Fallback: Start real count from 1 (or stored session count)
        const stored = localStorage.getItem('real_portfolio_views');
        const sessionVisited = sessionStorage.getItem('portfolio_visited');
        let count = stored ? parseInt(stored, 10) : 1;

        if (!sessionVisited) {
          count += 1;
          localStorage.setItem('real_portfolio_views', count.toString());
          sessionStorage.setItem('portfolio_visited', 'true');
        }

        if (isMounted) {
          setTotalViews(count);
          setLoading(false);
        }
        return;
      }

      try {
        const sessionVisited = sessionStorage.getItem('portfolio_visited');

        // Fetch current views row from 'page_views' table
        const { data, error } = await supabase
          .from('page_views')
          .select('views')
          .eq('id', 1)
          .single();

        if (error && error.code === 'PGRST116') {
          // Table or row doesn't exist yet: insert first row
          const { data: newRow } = await supabase
            .from('page_views')
            .insert([{ id: 1, views: 1 }])
            .select()
            .single();

          if (isMounted && newRow) {
            setTotalViews(newRow.views);
          }
        } else if (data) {
          let currentViews = data.views || 0;

          if (!sessionVisited) {
            currentViews += 1;
            // Update database count
            await supabase
              .from('page_views')
              .update({ views: currentViews })
              .eq('id', 1);

            sessionStorage.setItem('portfolio_visited', 'true');
          }

          if (isMounted) {
            setTotalViews(currentViews);
          }
        }
      } catch (err) {
        console.error('Error updating DB page views:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    handleDatabaseViewCount();

    // Realtime Supabase Presence tracking for "Watching Now"
    if (supabase) {
      const channel = supabase.channel('portfolio_presence', {
        config: {
          presence: { key: Math.random().toString(36).substring(2) },
        },
      });

      channel
        .on('presence', { event: 'sync' }, () => {
          const state = channel.presenceState();
          const count = Object.keys(state).length;
          if (isMounted) {
            setActiveViewers(Math.max(1, count));
          }
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            await channel.track({ online_at: new Date().toISOString() });
          }
        });

      return () => {
        isMounted = false;
        supabase.removeChannel(channel);
      };
    } else {
      if (isMounted) setActiveViewers(1);
      return () => {
        isMounted = false;
      };
    }
  }, []);

  return (
    <div className="inline-flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums text-[#525852]">
      {/* Watching Now / Live */}
      <div className="flex items-center gap-1.5" title="Real active viewers right now">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#28584b]" />
        <span className="font-semibold">{activeViewers}</span>
        <span>watching now</span>
      </div>

      <span aria-hidden="true">·</span>

      {/* Total Views */}
      <div className="flex items-center gap-1.5" title="Real total views saved in database">
        <Eye aria-hidden="true" className="h-3 w-3" />
        <span className="font-semibold">
          {loading ? '...' : totalViews.toLocaleString()}
        </span>
        <span>views</span>
      </div>
    </div>
  );
}


