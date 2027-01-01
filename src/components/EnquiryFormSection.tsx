import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import type { EnquiryFormErrors, EnquiryFormValues, Vehicle } from '../types/dealer';
import { BUSINESS_INFO } from '../data/inventory';
import {
  buildEnquiryWhatsappMessage,
  buildWhatsappUrl,
  getVehicleTitle,
  validateEnquiryForm,
} from '../utils/inventory';

interface EnquiryFormSectionProps {
  vehicles: Vehicle[];
  selectedVehicleLabel: string;
}

const GENERAL_OPTION = 'General Inventory / Looking for Another Model';

const TIME_SLOTS = [
  '10:00 AM – 12:00 PM',
  '12:00 PM – 03:00 PM',
  '03:00 PM – 06:00 PM',
  '06:00 PM – 08:00 PM',
];

export function EnquiryFormSection({ vehicles, selectedVehicleLabel }: EnquiryFormSectionProps) {
  const vehicleOptions = useMemo(
    () => [...vehicles.map((car) => getVehicleTitle(car)), GENERAL_OPTION],
    [vehicles]
  );

  const [values, setValues] = useState<EnquiryFormValues>({
    name: '',
    phone: '',
    vehicleLabel: selectedVehicleLabel || vehicleOptions[0] || GENERAL_OPTION,
    visitDate: '',
    visitTime: '',
    message: '',
  });
  const [errors, setErrors] = useState<EnquiryFormErrors>({});
  const [submittedValues, setSubmittedValues] = useState<EnquiryFormValues | null>(null);

  useEffect(() => {
    if (selectedVehicleLabel) {
      setValues((prev) => ({ ...prev, vehicleLabel: selectedVehicleLabel }));
      setSubmittedValues(null);
      setErrors((prev) => ({ ...prev, vehicleLabel: undefined }));
    }
  }, [selectedVehicleLabel]);

  function handleChange<K extends keyof EnquiryFormValues>(
    field: K,
    val: EnquiryFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateEnquiryForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }
    setSubmittedValues({ ...values });
  }

  function handleSendWhatsappDirect() {
    const validationErrors = validateEnquiryForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }
    setSubmittedValues({ ...values });
  }

  function handleReset() {
    setSubmittedValues(null);
    setValues({
      name: '',
      phone: '',
      vehicleLabel: vehicleOptions[0] || GENERAL_OPTION,
      visitDate: '',
      visitTime: '',
      message: '',
    });
    setErrors({});
  }

  const submittedWhatsappHref = submittedValues
    ? buildWhatsappUrl(
        buildEnquiryWhatsappMessage(submittedValues),
        BUSINESS_INFO.whatsappNumber
      )
    : '';

  return (
    <section
      id="book-test-drive"
      aria-labelledby="enquiry-heading"
      className="border-b border-[#272730] bg-[#0F0F12] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Context Column */}
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#E5A93C]">Book a Test Drive</p>
            <h2
              id="enquiry-heading"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F6] text-balance"
            >
              Schedule a Showroom Visit at Kompally
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
              Reserve a convenient slot to inspect the vehicle in person, take a road test,
              review service documents, or ask about trade-in valuation and financing options.
            </p>

            <div className="mt-8 space-y-4 border-t border-[#272730] pt-6 text-sm text-[#D4D4D8]">
              <div>
                <p className="text-xs text-[#A1A1AA]">Prefer a quick call?</p>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="mt-1 inline-flex items-center gap-2 font-display text-lg font-semibold text-[#F4F4F6] tabular-nums hover:text-[#E5A93C] transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                  <span>{BUSINESS_INFO.phoneDisplay}</span>
                </a>
              </div>
              <div>
                <p className="text-xs text-[#A1A1AA]">Showroom Address</p>
                <p className="mt-1 text-sm text-[#D4D4D8]">{BUSINESS_INFO.address}</p>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#272730] bg-[#18181D] p-6 sm:p-8">
              {submittedValues ? (
                <div
                  data-testid="enquiry-confirmation"
                  role="status"
                  className="space-y-6"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="h-6 w-6 shrink-0 text-[#E5A93C] mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F4F4F6]">
                        Enquiry Ready for {submittedValues.name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
                        Thank you. To reach our Kompally team immediately and confirm your
                        visit slot, send this summary directly on WhatsApp or call us.
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 gap-3 border-y border-[#272730] py-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-[#A1A1AA]">Phone</dt>
                      <dd className="font-medium text-[#F4F4F6] tabular-nums">
                        {submittedValues.phone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#A1A1AA]">Interested Car</dt>
                      <dd className="font-medium text-[#F4F4F6]">
                        {submittedValues.vehicleLabel}
                      </dd>
                    </div>
                    {submittedValues.visitDate ? (
                      <div>
                        <dt className="text-xs text-[#A1A1AA]">Preferred Date</dt>
                        <dd className="font-medium text-[#F4F4F6] tabular-nums">
                          {submittedValues.visitDate}
                        </dd>
                      </div>
                    ) : null}
                    {submittedValues.visitTime ? (
                      <div>
                        <dt className="text-xs text-[#A1A1AA]">Preferred Time</dt>
                        <dd className="font-medium text-[#F4F4F6] tabular-nums">
                          {submittedValues.visitTime}
                        </dd>
                      </div>
                    ) : null}
                  </dl>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <a
                      href={submittedWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#E5A93C] px-5 text-sm font-semibold text-[#0F0F12] transition-colors hover:bg-[#F0B94D]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Send via WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex h-12 items-center justify-center rounded-lg border border-[#272730] bg-[#0F0F12] px-5 text-sm font-semibold text-[#F4F4F6] transition-colors hover:border-[#3F3F4A]"
                    >
                      New Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-name"
                        className="mb-1.5 block text-sm font-medium text-[#E4E4E7]"
                      >
                        Full Name <span className="text-[#E5A93C]">*</span>
                      </label>
                      <input
                        id="enquiry-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={values.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="Your full name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'enquiry-name-error' : undefined}
                        className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] transition-colors focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                      />
                      {errors.name ? (
                        <p id="enquiry-name-error" className="mt-1.5 text-xs text-rose-400">
                          {errors.name}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-phone"
                        className="mb-1.5 block text-sm font-medium text-[#E4E4E7]"
                      >
                        Phone Number <span className="text-[#E5A93C]">*</span>
                      </label>
                      <input
                        id="enquiry-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        inputMode="tel"
                        value={values.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        placeholder="10-digit mobile number"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'enquiry-phone-error' : undefined}
                        className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3.5 text-sm text-[#F4F4F6] tabular-nums placeholder:text-[#71717A] transition-colors focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                      />
                      {errors.phone ? (
                        <p id="enquiry-phone-error" className="mt-1.5 text-xs text-rose-400">
                          {errors.phone}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-car"
                      className="mb-1.5 block text-sm font-medium text-[#E4E4E7]"
                    >
                      Interested Car <span className="text-[#E5A93C]">*</span>
                    </label>
                    <select
                      id="enquiry-car"
                      required
                      value={values.vehicleLabel}
                      onChange={(e) => handleChange('vehicleLabel', e.target.value)}
                      aria-invalid={Boolean(errors.vehicleLabel)}
                      className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3.5 text-sm text-[#F4F4F6] transition-colors focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                    >
                      {vehicleOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.vehicleLabel ? (
                      <p className="mt-1.5 text-xs text-rose-400">{errors.vehicleLabel}</p>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-date"
                        className="mb-1.5 block text-sm font-medium text-[#E4E4E7]"
                      >
                        Preferred Visit Date
                      </label>
                      <input
                        id="enquiry-date"
                        type="date"
                        value={values.visitDate}
                        onChange={(e) => handleChange('visitDate', e.target.value)}
                        aria-invalid={Boolean(errors.visitDate)}
                        className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3.5 text-sm text-[#F4F4F6] tabular-nums transition-colors focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C] [color-scheme:dark]"
                      />
                      {errors.visitDate ? (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.visitDate}</p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-time"
                        className="mb-1.5 block text-sm font-medium text-[#E4E4E7]"
                      >
                        Preferred Time Slot
                      </label>
                      <select
                        id="enquiry-time"
                        value={values.visitTime}
                        onChange={(e) => handleChange('visitTime', e.target.value)}
                        className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] px-3.5 text-sm text-[#F4F4F6] transition-colors focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                      >
                        <option value="">Any convenient time</option>
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-message"
                      className="mb-1.5 block text-sm font-medium text-[#E4E4E7]"
                    >
                      Message (Optional)
                    </label>
                    <textarea
                      id="enquiry-message"
                      rows={3}
                      value={values.message}
                      onChange={(e) => handleChange('message', e.target.value)}
                      placeholder="Ask about EMI options, exchange value, or specific inspection details..."
                      className="w-full rounded-lg border border-[#272730] bg-[#0F0F12] p-3.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] transition-colors focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                    />
                  </div>

                  <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                    <button
                      type="submit"
                      className="inline-flex h-12 flex-1 items-center justify-center rounded-lg bg-[#E5A93C] px-6 text-sm font-semibold text-[#0F0F12] whitespace-nowrap transition-colors hover:bg-[#F0B94D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0B94D]"
                    >
                      Prepare Test Drive Enquiry
                    </button>

                    <button
                      type="button"
                      onClick={handleSendWhatsappDirect}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#272730] bg-[#0F0F12] px-5 text-sm font-semibold text-[#F4F4F6] whitespace-nowrap transition-colors hover:border-[#25D366]/70 hover:text-[#25D366] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                      <span>Send via WhatsApp</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
