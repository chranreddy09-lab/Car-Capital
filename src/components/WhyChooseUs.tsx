import { WHY_CHOOSE_US } from '../data/inventory';

export function WhyChooseUs() {
  return (
    <section
      id="why-us"
      aria-labelledby="why-us-heading"
      className="border-b border-[#E4E4E7] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#C2410C]">Why Choose Car Capital</p>
            <h2
              id="why-us-heading"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111114] text-balance"
            >
              Built Around Honest Inspections and Straightforward Ownership
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#52525B]">
            Buying a second-hand car in Hyderabad should feel clear from your first test drive
            through final RC transfer.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] p-6 transition-colors duration-200 hover:border-[#D4D4D8]"
            >
              <div>
                <span className="font-display text-sm font-semibold text-[#C2410C] tabular-nums">
                  {item.number}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#111114]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">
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
