import { Mail, Phone, Globe, MapPin } from "lucide-react";
import useSeo from "../hooks/useSeo";
import PageHero from "../components/common/PageHero";
import { useSettings } from "../context/SettingsContext";
import { submitContact } from "../services/enquiryService";
import DynamicForm from "../components/forms/DynamicForm";
import { contactFields } from "../components/forms/formConfigs";
import { Eyebrow } from "../components/common/ui";

export default function Contact() {
  const SITE = useSettings();
  useSeo(
    "Contact Us",
    "Contact Novacrest Developers by email, phone or the enquiry form.",
  );
  const cards = [
    [Mail, "Email", SITE.email, `mailto:${SITE.email}`],
    [Phone, "Phone", SITE.phone, SITE.phoneHref],
    [Globe, "Website", SITE.website, SITE.websiteUrl],
  ];

  return (
    <>
      <PageHero
        eyebrow="Connect"
        kind="skyline"
        title="Let's talk."
        text="Tell us what you are planning across architecture, learning or careers and our team will respond."
      />
      <section className="section bg-zinc-100">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            {cards.map(([I, t, v, h]) => (
              <a
                key={t}
                href={h}
                className="arch-card flex items-start gap-4 p-5"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-zinc-950 text-white">
                  <I size={18} />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    {t}
                  </span>
                  <span className="mt-0.5 block break-all text-sm font-semibold text-zinc-950">
                    {v}
                  </span>
                </span>
              </a>
            ))}
            {SITE.address && (
              <div className="arch-card flex items-start gap-4 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-zinc-950 text-white">
                  <MapPin size={18} />
                </span>
                <span>
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Studio Address
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold text-zinc-950">
                    {SITE.address}
                  </span>
                </span>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-10 lg:col-span-8">
            <Eyebrow className="mb-2">Direct Message</Eyebrow>
            <h2 className="mb-6 text-3xl font-semibold text-zinc-950">
              Send us a message
            </h2>
            <DynamicForm
              type="contact"
              fields={contactFields}
              submitFn={submitContact}
              submitLabel="Send message"
              successText="Thank you. Your message has been received."
            />
          </div>
        </div>
      </section>
    </>
  );
}
