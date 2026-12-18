import { Inter } from "next/font/google";
import CTA from "@/components/sections/CTA";
import CustomerEvidence from "@/components/sections/CustomerEvidence";
import Hero from "@/components/sections/Hero";
import StartingPaths from "@/components/sections/StartingPaths";

const inter = Inter({ subsets: ["latin"], variable: "--font-home-inter" });

export default function HomePage() {
  return (
    <main className={`${inter.variable} home-visit`}>
      <Hero />
      <StartingPaths />
      <CustomerEvidence />
      <CTA />
    </main>
  );
}
