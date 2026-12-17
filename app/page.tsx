import { connection } from "next/server";
import { Suspense } from "react";
import { auth } from "../auth.ts";
import { LandingHero } from "../components/landing/LandingHero.tsx";
import { LandingNavbar } from "../components/landing/LandingNavbar.tsx";
import {
  CapabilitiesSection,
  CreativeGallery,
  CreativeJourney,
  FAQSection,
  FinalCTA,
  KineticTypography,
  LandingFooter,
  ProjectsShowcase,
  SkillsShowcase,
  StudioShowcase,
} from "../components/landing/LandingSections.tsx";

async function LandingShell() {
  await connection();
  const session = await auth();
  const isSignedIn = Boolean(session?.user);

  return (
    <div className="min-h-screen bg-[#012624] text-[#FFFFFF]">
      <LandingNavbar isSignedIn={isSignedIn} />
      <main>
        <LandingHero isSignedIn={isSignedIn} />
        <KineticTypography />
        <StudioShowcase />
        <CapabilitiesSection isSignedIn={isSignedIn} />
        <CreativeJourney />
        <SkillsShowcase isSignedIn={isSignedIn} />
        <CreativeGallery isSignedIn={isSignedIn} />
        <ProjectsShowcase isSignedIn={isSignedIn} />
        <FAQSection />
        <FinalCTA isSignedIn={isSignedIn} />
      </main>
      <LandingFooter />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#012624] text-[#EDFFFE] flex items-center justify-center text-sm">
          Loading Velora...
        </div>
      }
    >
      <LandingShell />
    </Suspense>
  );
}
