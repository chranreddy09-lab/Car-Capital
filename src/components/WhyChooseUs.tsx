import { WHY_CHOOSE_US } from '../data/inventory';

export function WhyChooseUs() {
  return (
    <section
      id="why-us"
      aria-labelledby="why-us-heading"
      className="border-b border-[#272730] bg-[#0F0F12] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#E5A93C]">Why Choose Car Capital</p>
            <h2
              id="why-us-heading"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F6] text-balance"
            >
              Built Around Honest Inspections and Straightforward Ownership
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
            Buying a second-hand car in Hyderabad should feel clear from your first test drive
            through final RC transfer.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-[#272730] bg-[#18181D] p-6 transition-colors duration-200 hover:border-[#3F3F4A]"
            >
              <div>
                <span className="font-display text-sm font-semibold text-[#E5A93C] tabular-nums">
                  {item.number}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#F4F4F6]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
