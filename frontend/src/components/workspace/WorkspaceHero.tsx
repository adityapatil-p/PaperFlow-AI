import heroBanner from "@/assets/banner/paperflow-hero-banner.png"

export function WorkspaceHero() {
  return (
    <img
      src={heroBanner}
      alt="PaperFlow — AI-Powered Assessment. From Academic Content to Smarter Question Papers. Features: Syllabus Aligned, Bloom Taxonomy, CO Mapped, AI Powered."
      className="block h-auto w-full rounded-2xl"
      draggable={false}
    />
  )
}
