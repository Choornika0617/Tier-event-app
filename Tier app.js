import { auth, currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getAccessibleTiers } from '@/lib/tiers';

export default async function EventsPage() {
  const { userId } = auth();
  if (!userId) return redirect('/sign-in');

  const user = await currentUser();
  const userTier = user?.publicMetadata?.tier?.toString().toLowerCase() ?? 'free';
  const accessibleTiers = getAccessibleTiers(userTier);

  const { data: events, error } = await supabase
    .from('events')
    .select('*')
    .in('tier', accessibleTiers)
    .order('event_date', { ascending: true });

  if (error) throw new Error(`Failed to load events: ${error.message}`);

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-6">
        Events for {userTier.toUpperCase()} Tier
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {events?.map(event => (
          <div
            key={event.id}
            className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all"
          >
            <img
              src={event.image_url || 'https://via.placeholder.com/400x200?text=Event+Image'}
              alt={event.title}
              className="w-full h-48 object-cover"
            />

            <div className="p-4">
              <h2 className="text-xl font-semibold mb-1">{event.title}</h2>
              <p className="text-sm text-gray-500 mb-2">
                {new Date(event.event_date).toLocaleDateString(undefined, {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
              <p className="text-gray-700 text-sm line-clamp-3">{event.description}</p>

              <span
                className={`inline-block mt-3 px-3 py-1 text-xs font-semibold rounded-full ${tierBadgeColor(
                  event.tier
                )}`}
              >
                {event.tier.toUpperCase()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}


function tierBadgeColor(tier: string) {
  switch (tier) {
    case 'free':
      return 'bg-gray-200 text-gray-700';
    case 'silver':
      return 'bg-slate-200 text-slate-800';
    case 'gold':
      return 'bg-yellow-200 text-yellow-800';
    case 'platinum':
      return 'bg-purple-200 text-purple-800';
    default:
      return 'bg-gray-100 text-gray-500';
  }
}
