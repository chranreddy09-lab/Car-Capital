import { ArrowUpRight, MapPin } from 'lucide-react';
import { BUSINESS_INFO } from '../data/inventory';

/**
 * Intentionally omits fabricated star scores, review counts, or invented customer quotes.
 * Directs visitors to genuine verified customer reviews hosted on Google Maps.
 */
export function ReviewsSection() {
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="border-b border-[#E4E4E7] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-[#C2410C]">Google Reviews</p>
            <h2
              id="reviews-heading"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111114] text-balance"
            >
              Read Verified Customer Experiences on Google
            </h2>
            <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#52525B]">
              We believe in authentic buyer feedback over staged website testimonials. Visit
              our Google Maps profile to read real, unedited customer reviews from drivers
              across Kompally, Alwal, Secunderabad, and Hyderabad—or leave a review after
              your visit.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={BUSINESS_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#EA580C] px-6 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#C2410C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
              >
                <span>View Reviews on Google Maps</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Honest Verification Card (Zero Fabricated Ratings) */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] p-6 sm:p-7">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#111114]">
                <MapPin className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
                <span>Verified Google Listing</span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                No placeholder scores or synthetic quotes are displayed here. Verified Google
                reviews and ratings are maintained directly on Google Maps for full
                transparency.
              </p>

              <dl className="mt-6 space-y-3 border-t border-[#E4E4E7] pt-5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#52525B]">Dealership</dt>
                  <dd className="font-medium text-[#111114] text-right">
                    {BUSINESS_INFO.name}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#52525B]">Location</dt>
                  <dd className="font-medium text-[#111114] text-right">
                    Kompally, Kaziguda
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#52525B]">Customer Feedback</dt>
                  <dd className="font-medium text-[#C2410C] text-right">
                    <a
                      href={BUSINESS_INFO.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      Open Google Profile
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
