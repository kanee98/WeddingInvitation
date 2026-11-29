import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Sparkles, Users, X } from 'lucide-react';
import type {
  GuestContext,
  InvitationContent,
  InvitationTemplateConfig,
} from '../../types/invitation';

interface SeatFinderSectionProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
  guest: GuestContext;
}

export function SeatFinderSection({
  template,
  content,
  guest,
}: SeatFinderSectionProps) {
  const [query, setQuery] = useState(() =>
    guest.hasExplicitGuest ? guest.name.split('&')[0].replace(/^(Mr\.|Mrs\.|Dr\.|Ms\.)\s*/i, '').trim() : ''
  );

  const filtered = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return content.seatingList;
    return content.seatingList.filter(
      (item) =>
        item.guestName.toLowerCase().includes(clean) ||
        item.tableName.toLowerCase().includes(clean) ||
        item.tableNumber.toLowerCase().includes(clean) ||
        item.zone.toLowerCase().includes(clean)
    );
  }, [content.seatingList, query]);

  if (content.seatingList.length === 0) return null;

  return (
    <section data-reveal="section" className="relative px-5 py-8">
      <div
        className="mx-auto max-w-[345px] rounded-2xl border p-5 shadow-sm"
        style={{
          borderColor: 'var(--inv-border)',
          backgroundColor: 'var(--inv-surface)',
        }}
      >
        <div className="text-center">
          <p
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.26em]"
            style={{ color: 'var(--inv-accent)' }}
          >
            <Sparkles className="h-3 w-3" /> Live Reception Concierge
          </p>
          <h3
            className="mt-1.5 text-2xl font-normal"
            style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
          >
            Find Your Seat
          </h3>
          <p
            className="mt-1 text-xs"
            style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
          >
            Search your surname or table name to locate your reserved banquet table.
          </p>
        </div>

        {/* Search Input */}
        <div
          className="mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5"
          style={{
            borderColor: 'var(--inv-border)',
            backgroundColor: 'var(--inv-surface-alt)',
          }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--inv-accent)' }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search surname (e.g., Silva, Perera, Fernando)..."
            className="w-full bg-transparent text-xs outline-none placeholder:opacity-60"
            style={{ color: 'var(--inv-ink)' }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="rounded-full p-0.5 opacity-70 hover:opacity-100"
              style={{ color: 'var(--inv-muted)' }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Results */}
        <div className="mt-3.5 max-h-72 space-y-2.5 overflow-y-auto pr-0.5">
          {filtered.length === 0 ? (
            <div
              className="rounded-xl border border-dashed px-4 py-5 text-center text-xs"
              style={{ borderColor: 'var(--inv-border)', color: 'var(--inv-muted)' }}
            >
              No matching reservation found for &ldquo;{query}&rdquo;. Please check with our welcome host desk.
            </div>
          ) : (
            filtered.map((seat) => (
              <motion.div
                layout
                key={`${seat.tableNumber}-${seat.guestName}`}
                className="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3"
                style={{
                  borderColor: 'var(--inv-border)',
                  backgroundColor: 'var(--inv-canvas)',
                }}
              >
                <div className="min-w-0">
                  <p
                    className="truncate text-xs font-semibold"
                    style={{ color: 'var(--inv-ink)' }}
                  >
                    {seat.guestName}
                  </p>
                  <p
                    className="mt-0.5 text-[11px]"
                    style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
                  >
                    {seat.tableName} · {seat.zone}
                  </p>
                  <span
                    className="mt-1 inline-flex items-center gap-1 text-[10px]"
                    style={{ color: 'var(--inv-accent)' }}
                  >
                    <Users className="h-2.5 w-2.5" /> {seat.seats}
                  </span>
                </div>

                <div
                  className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border text-center"
                  style={{
                    borderColor: template.palette.accent,
                    backgroundColor: 'var(--inv-surface)',
                  }}
                >
                  <span className="text-[8px] uppercase tracking-wider" style={{ color: 'var(--inv-muted)' }}>
                    Table
                  </span>
                  <span
                    className="text-sm font-semibold"
                    style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-display)' }}
                  >
                    {seat.tableNumber}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
