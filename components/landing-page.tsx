"use client";

import "./landing/landing.css";
import { Hero } from "./landing/hero";
import { Proof } from "./landing/proof";
import { Services } from "./landing/services";
import { Method } from "./landing/method";
import { Experience } from "./landing/experience";
import { About } from "./landing/about";
import { Contact } from "./landing/contact";

// Hero (the pixel ribbon: fuzzy need -> clear product) -> proof strip ->
// services -> method -> experience -> about -> contact. Styles in landing/landing.css,
// all scoped under .lp.
const LandingPage = () => (
  <main className="lp">
    <Hero />
    <Proof />
    <Services />
    <Method />
    <Experience />
    <About />
    <Contact />
  </main>
);

export default LandingPage;
