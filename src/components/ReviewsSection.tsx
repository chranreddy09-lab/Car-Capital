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
      className="border-b border-[#272730] bg-[#0F0F12] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-[#E5A93C]">Google Reviews</p>
            <h2
              id="reviews-heading"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F6] text-balance"
            >
              Read Verified Customer Experiences on Google
            </h2>
            <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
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
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#E5A93C] px-6 text-sm font-semibold text-[#0F0F12] whitespace-nowrap transition-colors hover:bg-[#F0B94D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0B94D]"
              >
                <span>View Reviews on Google Maps</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Honest Verification Card (Zero Fabricated Ratings) */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#272730] bg-[#18181D] p-6 sm:p-7">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F4F4F6]">
                <MapPin className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                <span>Verified Google Listing</span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                No placeholder scores or synthetic quotes are displayed here. Verified Google
                reviews and ratings are maintained directly on Google Maps for full
                transparency.
              </p>

              <dl className="mt-6 space-y-3 border-t border-[#272730] pt-5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#A1A1AA]">Dealership</dt>
                  <dd className="font-medium text-[#F4F4F6] text-right">
                    {BUSINESS_INFO.name}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#A1A1AA]">Location</dt>
                  <dd className="font-medium text-[#F4F4F6] text-right">
                    Kompally, Kaziguda
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#A1A1AA]">Customer Feedback</dt>
                  <dd className="font-medium text-[#E5A93C] text-right">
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
