import { SITE } from "@/constants/site";
import { Marquee } from "@/components/common/Marquee";
import { HeroSection } from "@/features/hero";
import { AboutSection } from "@/features/about";
import { StackGrid } from "@/features/stack";
import { SelectedWork } from "@/features/projects";
import { Journey } from "@/features/journey";
import { BlogPreview } from "@/features/blog";
import { HowIWork } from "@/features/principles";
import { LetsTalk } from "@/features/contact";

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <Marquee items={SITE.MARQUEE} className="animate-fade [animation-delay:1.1s]" />
      <AboutSection />
      <StackGrid />
      <SelectedWork />
      <Journey />
      <BlogPreview />
      <HowIWork />
      <LetsTalk />
    </main>
  );
}
