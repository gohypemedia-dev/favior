import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Dumbbell, HeartHandshake, PencilRuler, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const philosophy = [
  { title: "Quality First", description: "We focus on product quality, functionality and durability.", icon: ShieldCheck },
  { title: "Designed for Everyday Performance", description: "Products that fit naturally into your training and daily lifestyle.", icon: Dumbbell },
  { title: "Simplicity Meets Style", description: "Clean aesthetics, thoughtful details and premium presentation.", icon: PencilRuler },
  { title: "Customer First", description: "We aim to deliver a reliable and satisfying shopping experience.", icon: HeartHandshake },
];

export default async function StoryPage() {
  const dbProducts = await db.product.findMany({
    take: 4,
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, mainImage: true },
  });

  const heroImg = dbProducts[0]?.mainImage || "";
  const subImg1 = dbProducts[1]?.mainImage || "";
  const subImg2 = dbProducts[2]?.mainImage || "";
  return (
    <div className="bg-white text-zinc-900 font-sans overflow-x-hidden">
      {/* Navigation */}
      <Navbar />

      <main style={{ paddingTop: "6rem", paddingBottom: "4rem" }}>
        {/* Hero Section */}
        <section 
          style={{ 
            position: "relative", 
            padding: "4rem 1.5rem", 
            display: "flex", 
            flexDirection: "column", 
            alignItems: "center", 
            justifyContent: "center", 
            textAlign: "center", 
            overflow: "hidden",
            minHeight: "40vh"
          }}
        >
          {/* We keep the basic Tailwind classes for purely visual gradients/colors if they work, 
              but layout is purely inline CSS. */}
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-100 via-white to-white opacity-80"></div>
          
          <div style={{ maxWidth: "56rem", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <h1 style={{ margin: 0, fontSize: "clamp(2.5rem, 5vw + 1rem, 4.5rem)", fontWeight: 800, textTransform: "uppercase", lineHeight: 1 }}>
              FAVIOR <br style={{ display: "block" }} />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-800 to-zinc-500">
                Built for Those Who Push Further
              </span>
            </h1>
            <p style={{ maxWidth: "42rem", margin: "0 auto", fontSize: "clamp(1rem, 2vw + 0.5rem, 1.25rem)", color: "#52525b", lineHeight: 1.6 }}>
              At FAVIOR, we believe fitness is a mindset, a commitment and a lifestyle.
            </p>
          </div>
        </section>

        {/* The Beginning */}
        <section style={{ padding: "4rem 1.5rem" }}>
          <div style={{ 
            maxWidth: "80rem", 
            margin: "0 auto", 
            display: "flex", 
            flexWrap: "wrap", 
            alignItems: "center", 
            gap: "3rem" 
          }}>
            {/* Image Box - Intrinsic Responsive Flex */}
            <div style={{ 
              flex: "1 1 400px", 
              minWidth: 0, 
              position: "relative", 
              height: "clamp(300px, 40vw, 500px)", 
              borderRadius: "1.5rem", 
              overflow: "hidden" 
            }}>
              <div className="absolute inset-0 bg-black/5 z-10 transition-colors hover:bg-transparent"></div>
              {heroImg && (
                <Image 
                  src={heroImg} 
                  alt="Favior Product" 
                  fill 
                  style={{ objectFit: "contain", objectPosition: "center", padding: "16px" }}
                />
              )}
            </div>
            
            {/* Text Box - Intrinsic Responsive Flex */}
            <div style={{ 
              flex: "1 1 400px", 
              minWidth: 0,
              containerType: "inline-size", 
              display: "flex", 
              flexDirection: "column", 
              gap: "1.5rem" 
            }}>
              <h2 style={{ margin: 0, fontSize: "min(3rem, 6.7cqi)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "-0.02em" }}>
                Our Story
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", color: "#52525b", fontSize: "clamp(1rem, 1.5vw, 1.125rem)", lineHeight: 1.6 }}>
                <p style={{ margin: 0 }}>
                  We created FAVIOR with a simple vision to bring together functionality, quality and modern design through premium fitness essentials.
                </p>
                <p style={{ margin: 0 }}>
                  From everyday hydration to training accessories, every product is designed to complement your active lifestyle.
                </p>
                <p style={{ margin: 0 }}>
                  We believe fitness products should perform well, look good, feel premium and fit into your everyday routine.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Our Philosophy */}
        <section style={{ 
          marginTop: "2rem", 
          backgroundColor: "#000", 
          color: "#fff", 
          padding: "5rem 1.5rem", 
          position: "relative", 
          overflow: "hidden" 
        }}>
          {/* Subtle background glow */}
          <div style={{ position: "absolute", top: 0, right: 0, width: "300px", height: "300px", backgroundColor: "#27272a", borderRadius: "9999px", filter: "blur(100px)", opacity: 0.3, transform: "translate(50%, -50%)" }}></div>
          
          <div style={{ maxWidth: "56rem", margin: "0 auto", textAlign: "center", position: "relative", zIndex: 10, display: "flex", flexDirection: "column", gap: "2rem" }}>
            <h2 style={{ margin: 0, fontSize: "clamp(2rem, 4vw, 3.5rem)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "-0.02em" }}>
              Our Philosophy
            </h2>
            
            <div style={{ 
              display: "flex", 
              flexWrap: "wrap", 
              gap: "2rem", 
              paddingTop: "2rem", 
              justifyContent: "center" 
            }}>
              {philosophy.map(({ title, description, icon: Icon }) => (
                <div key={title} className="flex min-w-0 flex-[1_1_250px] flex-col items-center gap-4 text-center">
                  <div className="grid size-12 place-items-center rounded-full bg-zinc-800">
                    <Icon aria-hidden="true" className="size-6" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-400">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* The Future */}
        <section style={{ padding: "5rem 1.5rem" }}>
          <div style={{ 
            maxWidth: "80rem", 
            margin: "0 auto", 
            display: "flex", 
            flexWrap: "wrap", 
            alignItems: "center", 
            gap: "3rem" 
          }}>
            {/* Text Box */}
            <div style={{ flex: "1 1 400px", minWidth: 0, display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <h2 style={{ margin: 0, fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "-0.02em" }}>
                Our Vision
              </h2>
              <p style={{ margin: 0, color: "#52525b", fontSize: "clamp(1rem, 1.5vw, 1.125rem)", lineHeight: 1.6 }}>
                To build FAVIOR into a trusted fitness and lifestyle brand that inspires people to move better, train harder and live actively.
              </p>
              <p className="font-semibold">FAVIOR. Elevate Your Everyday.</p>
              <div style={{ marginTop: "1rem" }}>
                <Link 
                  href="/collections" 
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "1rem 2rem", fontSize: "0.875rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#fff", backgroundColor: "#000", borderRadius: "9999px", textDecoration: "none" }}
                >
                  Explore The Collection
                </Link>
              </div>
            </div>
            
            {/* Images Box */}
            <div style={{ flex: "1 1 400px", minWidth: 0, display: "flex", gap: "1rem" }}>
              <div style={{ flex: "1", display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{ position: "relative", height: "clamp(150px, 25vw, 250px)", borderRadius: "1rem", overflow: "hidden", backgroundColor: "#f9f9f9" }}>
                  {subImg1 && <Image src={subImg1} alt="Favior Product" fill style={{ objectFit: "contain", padding: "12px" }} />}
                </div>
                <div style={{ position: "relative", height: "clamp(100px, 15vw, 150px)", borderRadius: "1rem", overflow: "hidden", backgroundColor: "#f4f4f5", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ color: "#a1a1aa", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", fontSize: "0.75rem" }}>
                    Premium
                  </span>
                </div>
              </div>
              <div style={{ flex: "1", display: "flex", flexDirection: "column", gap: "1rem", paddingTop: "2rem" }}>
                <div style={{ position: "relative", height: "clamp(100px, 15vw, 150px)", borderRadius: "1rem", overflow: "hidden", backgroundColor: "#000", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ color: "#fff", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", fontSize: "0.75rem" }}>
                    Crafted
                  </span>
                </div>
                <div style={{ position: "relative", height: "clamp(150px, 25vw, 250px)", borderRadius: "1rem", overflow: "hidden", backgroundColor: "#f9f9f9" }}>
                  {subImg2 && <Image src={subImg2} alt="Favior Product" fill style={{ objectFit: "contain", padding: "12px" }} />}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
