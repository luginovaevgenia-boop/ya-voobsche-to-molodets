---
version: alpha
colors:
  paper: "#f6f0e5"
  ink: "#302a25"
  burgundy: "#782d3c"
  line: "#c6b9a5"
  muted: "#706456"
  certificateName: "#962b38"
typography:
  interface:
    fontFamily: "Manrope, InterfaceFallback, Arial, sans-serif"
  serif:
    fontFamily: "Committee, Georgia, serif"
  name:
    fontFamily: "Calligraphy, Committee, serif"
  utility:
    fontFamily: "Manrope, InterfaceFallback, Arial, sans-serif"
rounded:
  DEFAULT: "0px"
spacing:
  page: "22px"
components:
  primary:
    backgroundColor: "#782d3c"
    textColor: "#fffaf1"
---

## Overview

A Russian mobile certificate generator. The interface resembles a committee's paper reception desk. Its signature is the oversized typographic declaration “Я вообще-то молодец”, with a restrained application form below it. The user's five certificate references govern the award artwork.

## Colors

Runtime owner: src/style.module.css :root variables. Paper, ink, burgundy and line map to --paper, --ink, --burgundy and --line. Muted copy maps to --muted. Use burgundy for primary action and official accents, with textual errors rather than color alone.

## Typography

Self-hosted DejaVu Serif (Committee) supports all required Sakha letters. Great Vibes provides calligraphy; CommitteeScript (DejaVu Serif Italic) supplies glyph fallback. No external font service. Certificate names and text are measured using the actual loaded fonts before rendering.

User update: all website interface text uses self-hosted Manrope, matching the user’s Manrope / Muller references, including headings, utility copy and forms. Use weight 400 for body text and 650 for main headings. A small DejaVu Sans subset supplies the four Sakha glyphs missing in Manrope (Ҕ, ҕ, Ҥ, ҥ) and the external-link arrow. Certificate typography remains ceremonial. Recipient names use the same deep red-burgundy #962b38 in all five designs, independently of each template's body ink. The renderer owns this name color so preview, PNG and JPEG match.

## Layout

Document scrolling; no viewport lock. Symmetric scrollbar gutters keep the content centered in the viewport. A 560px reception form; two-column result above 760px and a single column below. Award canvas always uses 9:16, internally 1080×1920. Controls are outside the canvas.

## Elevation & Depth

Only the certificate has a restrained paper shadow. No floating cards or glass effects.

## Shapes

Square controls, hairline rules, native radios and checkboxes. Native modal dialog for manual image saving.

## Components

All result actions share styles and native button semantics. The certificate renderer is src/lib/render.ts and owns both preview and export. Separate template-safe text rectangles live in src/data/templates.ts.

## Do's and Don'ts

Preserve source award text exactly. Never invent entries or renumber IDs. Do not introduce state symbols or mascots. Local storage is best-effort, never required. Respect reduced motion.
