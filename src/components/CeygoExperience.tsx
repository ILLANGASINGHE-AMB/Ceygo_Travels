import { Compass, MapPin, Headphones, Leaf } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { MaskTextReveal } from "@/components/motion/MaskTextReveal";

const EXPERIENCE_PILLARS = [
  {
    id: "tailored-journeys",
    title: "Tailored Journeys",
    description: "Your journey, your way.",
    Icon: Compass,
  },
  {
    id: "local-expertise",
    title: "Local Expertise",
    description: "Discover more with local guides.",
    Icon: MapPin,
  },
  {
    id: "always-by-your-side",
    title: "Always By Your Side",
    description: "Dedicated support, 24/7.",
    Icon: Headphones,
  },
  {
    id: "authentic-experiences",
    title: "Authentic Experiences",
    description: "Go beyond the ordinary.",
    Icon: Leaf,
  },
] as const;

export function CeygoExperience() {
  return (
    <section id="discover" className="bg-[#F7F6F2] py-24 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-5xl px-6 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Reveal variant="fade-in" duration={600}>
            <p className="text-[14px] font-semibold uppercase tracking-[0.18em] text-[#087F8C]">
              THE CEYGO EXPERIENCE
            </p>
          </Reveal>

          <MaskTextReveal
            as="h2"
            delay={90}
            duration={780}
            wrapperClassName="mt-3.5"
            className="text-[clamp(36px,3.6vw,44px)] font-extrabold leading-[1.14] tracking-[-0.02em] text-[#073A48]"
          >
            Travel Differently.
          </MaskTextReveal>

          <Reveal variant="fade-in" delay={200} duration={650}>
            <p className="mt-3.5 text-[18px] font-normal leading-relaxed text-[#647477]">
              Thoughtfully planned. Personally experienced.
            </p>
          </Reveal>
        </div>

        {/* Strict 2 columns x 2 rows on desktop & tablet, revealed in reading order */}
        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-1 gap-x-16 gap-y-14 sm:mt-20 sm:grid-cols-2 sm:gap-x-20 sm:gap-y-16 lg:gap-x-28">
          {EXPERIENCE_PILLARS.map(({ id, title, description, Icon }, idx) => (
            <Reveal
              key={id}
              variant="fade-up"
              duration={650}
              delay={120 + idx * 100}
              className="flex flex-col items-center text-center"
            >
              <Icon
                className="h-[40px] w-[40px] text-[#087F8C]"
                strokeWidth={1.65}
                aria-hidden="true"
              />
              <h3 className="mt-5 text-[22px] font-bold tracking-[-0.01em] text-[#073A48]">
                {title}
              </h3>
              <p className="mt-2 text-[16px] font-normal leading-relaxed text-[#647477]">
                {description}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
