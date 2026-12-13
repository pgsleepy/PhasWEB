import Head from "next/head";
import { ghosts } from "../lib/ghosts";

const origin = "https://phas-web.vercel.app";
const pages = {
  "/": {
    title: "Phasmophobia Helper & Evidence Tracker | PhasWEB",
    description:
      "Use this Phasmo helper to identify ghosts, track evidence with friends and compare footsteps. Play Standard, Nightmare, Insanity or 0 sanity / 0 evidence.",
  },
  "/ghost-guide": {
    title: "Phasmophobia Ghost Guide | Speeds, Evidence & Hunt Blinks",
    description: `Compare all ${ghosts.length} Phasmophobia ghosts in one cheat sheet. Hear footsteps, check forced evidence and hunt sanity, and spot Phantom blinks or an Obake shapeshift.`,
  },
  "/zero-evidence": {
    title: "Phasmophobia 0 Sanity / 0 Evidence Guide | PhasWEB",
    description:
      "Identify ghosts with no evidence in Phasmophobia. Compare ghost speeds and hunt blinks, check for Mimic orbs and use the smudge timer at zero sanity.",
  },
};

export function SiteHead({ path }: { path: keyof typeof pages }) {
  const { title, description } = pages[path];
  const url = origin + path;
  return (
    <Head>
      <title>{title}</title>
      <link rel="icon" href="/mark.svg" />
      <link rel="canonical" href={url} />
      <meta name="description" content={description} />
      <meta property="og:site_name" content="PhasWEB" />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={origin + "/moonrise.webp"} />
      <meta property="og:image:alt" content="Moonlight over a haunted house in the forest" />
      <meta name="twitter:card" content="summary_large_image" />
      {path === "/" && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "PhasWEB",
              url,
              description,
              author: { "@type": "Person", name: "PGSleepy", url: "https://github.com/pgsleepy" },
            }),
          }}
        />
      )}
    </Head>
  );
}
