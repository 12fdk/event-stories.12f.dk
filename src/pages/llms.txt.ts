import type { APIRoute } from "astro";
import { getPosts } from "../i18n/blog";
import { LLMS_APP_STORE_URL } from "../utils/appStoreCampaign.mjs";

// llms.txt is generated rather than committed as a static file. The previous
// hand-maintained public/llms.txt listed only the homepage and the three policy
// pages, so the entire blog — the site's actual content library — was invisible
// to AI crawlers, and its "Last updated" line drifted months out of date.
// Generating it from the content collection means neither can happen again.

const SITE = "https://event-stories.12f.dk";

export const GET: APIRoute = async () => {
  // English posts only; translations (src/content/blog/<locale>/) stay out.
  const posts = await getPosts("en");

  const iso = (d: Date) => d.toISOString().slice(0, 10);
  // Newest post date, falling back to build date for an empty collection.
  const lastUpdated = posts.length ? iso(posts[0].data.publishDate) : iso(new Date());

  const body = `# Event Stories: Party Planner

> Event Stories is a free iOS app (iPhone, iOS 17.0+) that gives event hosts, wedding planners, and party organizers a single place to manage guest lists, budgets, schedules, and vendors — then export the whole plan as a professional PDF. Works fully offline, syncs via iCloud, and collects zero personal data.

## Key Facts

- **Name**: Event Stories: Party Planner
- **Platform**: iPhone (iOS 17.0+)
- **Price**: Free (optional Premium Lifetime upgrade — one-time purchase, no subscription)
- **Developer**: Robert Jensen (12f)
- **App Store**: ${LLMS_APP_STORE_URL}
- **Website**: ${SITE}
- **Contact**: robert@12f.dk
- **Last updated**: ${lastUpdated}

## Who it's for

- Couples planning weddings who want one app for guests, budget, vendors, and timeline
- Parents planning birthday parties, showers, and family celebrations
- Corporate event coordinators who need shareable PDF reports for stakeholders
- Fundraiser and gala organizers tracking sponsors and attendees
- Anyone hosting a multi-vendor event who wants to stop juggling spreadsheets

## Problem it solves

Event hosts typically juggle 3–6 separate tools — spreadsheets for guests, a notes app for vendors, a calendar for the timeline, and screenshots for the budget. Event Stories consolidates all of that into one iPhone-native app that works offline (useful at venues with bad signal) and exports everything as a single PDF.

## Why choose Event Stories

- **All-in-one**: guest list + budget + schedule + vendors in one app, not four
- **Offline-first**: every feature works without internet — ideal for venue walkthroughs
- **Privacy-first**: data stored locally, optional iCloud sync, zero tracking, no ads
- **Professional PDF export**: one tap generates a shareable report
- **Native iOS**: not a web wrapper; uses native iOS patterns, widgets, and iCloud

## Features

- **Guest List Management** — RSVP tracking (invited, confirmed, declined, maybe), dietary needs, plus-ones, seating/table assignments
- **Budget Tracking** — visual expense charts by category, vendor payment tracking, remaining budget at a glance
- **Schedule & Timeline** — detailed event-day timelines with map integration and reminders
- **Vendor Management** — contacts, contracts, payments, and communications in one place
- **PDF Export** — professional reports combining guests, budget, vendors, and schedule
- **iCloud Sync** — events stay up to date across iPhone and other Apple devices
- **Offline Support** — full functionality without internet access
- **Photo Documentation** — capture and organize event photos and inspiration
- **Task Management** — to-do lists and checklists with priorities

## Pages

- [Home](${SITE}/): App overview, features, how it works, FAQ
- [Blog](${SITE}/blog/): Practical guides on planning, budgeting, and running great events
- [Free planning tools](${SITE}/tools/): Calculators for party food, catering trays and RSVP turnout, and a party timeline generator
- [Party planning hub](${SITE}/parties/): guides and tools by party type (birthdays, baby showers, dinner and backyard parties)
- [Wedding planning hub](${SITE}/weddings/): wedding guides and calculators in planning order
- [Privacy Policy](${SITE}/privacy-policy/): Data handling and privacy commitments
- [Terms and Conditions](${SITE}/terms-and-conditions/): Usage terms
- [Cookies Policy](${SITE}/cookies-policy/): Cookie usage (none for tracking)

## Free planning tools

Browser calculators, free and without sign-up. Each shows its rules of thumb and the math.

- [Party Food Calculator](${SITE}/tools/party-food-calculator/): food, drinks, ice and supplies for any guest count and party style
- [Catering Tray Calculator](${SITE}/tools/catering-tray-calculator/): how many half or full steam-table trays to order per dish
- [RSVP Turnout Calculator](${SITE}/tools/rsvp-turnout-calculator/): how many invited guests will come, before and while replies arrive
- [Party Timeline Generator](${SITE}/tools/party-timeline-generator/): a printable day-of schedule from setup to cleanup for the party type, start time and length

## Use cases

- [Baby shower planner app](${SITE}/baby-shower-planner-app/): planning a baby shower with co-hosts, guest list, wish list and timeline
- [Birthday party planner app](${SITE}/birthday-party-planner-app/): kids' parties, surprise parties and milestone birthday dinners

## Guides

Long-form, independently useful guides. Each is written by Robert Jensen and covers one planning problem end to end.

${posts
  .map(
    p =>
      `- [${p.data.title}](${SITE}/blog/${p.slug}/) (${iso(p.data.publishDate)}): ${p.data.description}`,
  )
  .join("\n")}

## Quick Answers

- **Is it free?** Yes for one event with up to 10 guests, including tasks, schedule, notes, documents, photos and wish lists. Pro adds unlimited events and guests, budgets, sharing, contact import and PDF/calendar export: 7-day free trial, then a one-time purchase, no subscription.
- **Does it work offline?** Yes — fully offline, ideal for venue visits.
- **Android version?** Not currently. iPhone-only (iOS 17.0+).
- **Does it share data?** No. Data stays on device; optional iCloud sync uses your private iCloud account.
- **Can I share plans with co-planners?** Yes, via professional PDF export.
- **In-app purchases?** One-time Premium Lifetime upgrade. No ads, no subscriptions.

## Detailed Information

For complete app details, use cases, and technical specs, see: ${SITE}/llms-full.txt
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
};
