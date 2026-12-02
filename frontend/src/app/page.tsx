import HomePage from "@/components/homepage/HomePage";

/**
 * Public homepage and entry point. It needs no session; the only wired control
 * is the header CTA, which opens /login (design/homepage/README.md §8).
 */
export default function Home() {
  return <HomePage />;
}
