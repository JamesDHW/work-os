import { globalFontFace } from "@vanilla-extract/css";
import geistMonoUrl from "geist-fonts/geist-mono/GeistMono-Variable.woff2?url";
import geistSansUrl from "geist-fonts/geist-sans/Geist-Variable.woff2?url";

// Geist Sans and Mono from the geist npm package, bundled with the app (no CDN). vite.config.ts maps geist-fonts.
globalFontFace("Geist", { src: `url(${geistSansUrl}) format("woff2")`, fontWeight: "100 900", fontStyle: "normal", fontDisplay: "swap" });

globalFontFace("Geist Mono", { src: `url(${geistMonoUrl}) format("woff2")`, fontWeight: "100 900", fontStyle: "normal", fontDisplay: "swap" });
