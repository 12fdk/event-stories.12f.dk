import type { TemplateConfig } from "./configType";
import { SITE_APP_STORE_URL } from "./appStoreCampaign.mjs";

const templateConfig: TemplateConfig = {
  name: "Event Stories",
  seo: {
    title: "Event Stories - Free Party Planner App for iPhone",
    description:
      "Plan your perfect event with guest lists, budget tracking, schedules, and vendor management. Export professional PDF reports. Free for iPhone - download now!",
  },
  // Draws grid behind main container
  backgroundGrid: false,
  logo: "/logo.png",
  theme: "home",
  // Forces theme to be chosen above, no matter what user prefers
  forceTheme: false,
  // Shows switch to toggle between dark and light modes
  showThemeSwitch: true,
  appStoreLink: SITE_APP_STORE_URL,
  googlePlayLink: "",
  footer: {
    legalLinks: {
      termsAndConditions: false,
      cookiesPolicy: false,
      privacyPolicy: false,
    },
    socials: {},
    links: [
      { href: "/#features", title: "Features" },
      { href: "/#use-cases", title: "Use cases" },
      { href: "/#how-it-works", title: "How it works" },
      { href: "/#gallery", title: "Gallery" },
      { href: "/blog", title: "Blog" },
      { href: "/tools/", title: "Free tools" },
      { href: "/weddings/", title: "Weddings" },
      { href: "/parties/", title: "Parties" },
      { href: "/#faq", title: "FAQ" },
    ],
  },
  topNavbar: {
    cta: "Get the app",
    disableWidthAnimation: false,
    hideAppStore: false,
    hideGooglePlay: true,
    links: [
      { href: "/#features", title: "Features" },
      { href: "/#how-it-works", title: "How it works" },
      // The hubs take the place of the home's "Use cases" anchor in the top
      // bar: they are the deep version of it (the footer keeps the anchor).
      // Below lg the bar has no room for them; the phone menu and the footer
      // always list them.
      { href: "/weddings/", title: "Weddings", wideOnly: true },
      { href: "/parties/", title: "Parties", wideOnly: true },
      { href: "/blog", title: "Blog" },
      { href: "/tools/", title: "Tools" },
      { href: "/#faq", title: "FAQ" },
    ],
  },
  appBanner: {
    id: "app-banner",
    title: "Download Event Stories Today!",
    subtitle:
      "Your complete event planning companion. Manage guest lists, track budgets, coordinate schedules, and organize vendors. Available on the App Store.",
    screenshots: [
      "/screenshots/projects-list.webp",
      "/screenshots/guest-list.webp",
      "/screenshots/budget-overview.webp",
    ],
  },
  home: {
    seo: {
      title: "Event Stories - Free Party Planner App for iPhone",
      description:
        "Plan your perfect event with guest lists, budget tracking, schedules, and vendor management. Export professional PDF reports. Free for iPhone - download now!",
    },
    testimonials: {
      id: "testimonials",
      title: "What Event Planners Say",
      subtitle: "Hear from hosts using Event Stories",
      cards: [
        {
          name: "Emma L.",
          comment:
            "Event Stories made planning my wedding so much easier. The guest list with RSVP tracking was perfect, and I could see exactly where the budget was going with the visual charts.",
        },
        {
          name: "Michael K.",
          comment:
            "I organize corporate events regularly and Event Stories keeps everything in one place. Guest management, vendor contacts, schedules - it's all there. The PDF export is great for sharing with clients.",
        },
        {
          name: "Sarah B.",
          comment:
            "Planned my daughter's birthday party without any stress. The task lists kept me on track, and I loved being able to document everything with photos. Will definitely use it for future events!",
        },
      ],
    },
    howItWorks: {
      id: "how-it-works",
      title: "How it works",
      subtitle:
        "Plan your perfect event from start to finish with Event Stories",
      steps: [
        {
          title: "Create Your Event",
          subtitle:
            "Set up your event with date, budget, and details to get started planning your celebration.",
          image: "/screenshots/projects-list.webp",
        },
        {
          title: "Build Your Guest List",
          subtitle:
            "Add guests, track RSVPs, manage dietary requirements, and organize seating arrangements.",
          image: "/screenshots/guest-list.webp",
        },
        {
          title: "Track Your Budget",
          subtitle:
            "Monitor spending with visual charts showing expenses by category and remaining budget at a glance.",
          image: "/screenshots/budget-overview.webp",
        },
        {
          title: "Export & Share",
          subtitle:
            "Generate professional PDF reports with guest lists, budgets, and event details to share with your team.",
          image: "/screenshots/export-pdf.webp",
        },
      ],
    },
    features: {
      id: "features",
      title: "Everything You Need for Your Event",
      subtitle:
        "Plan, organize, and execute memorable events with powerful features",
      cards: [
        {
          title: "Guest List Management",
          subtitle:
            "Track RSVPs, manage contact info, dietary requirements, and plus-ones. Keep your guest list organized and up-to-date.",
          emoji: "👥",
        },
        {
          title: "Budget Tracking",
          subtitle:
            "Visualize expenses by category, track payments to vendors, and stay on top of your event budget with clear charts.",
          emoji: "💰",
        },
        {
          title: "Schedule & Timeline",
          subtitle:
            "Build the run of show for the day with times, durations, and locations. Coordinate vendors and activities, then export to your calendar.",
          emoji: "📅",
        },
        {
          title: "Seating & Table Planner",
          subtitle:
            "Arrange tables and drag guests to their seats. Balance the head table, track who's seated, and see every table fill up at a glance.",
          emoji: "🪑",
        },
        {
          title: "Task Checklist",
          subtitle:
            "Keep every to-do in one checklist with due dates and reminders — from booking the venue to sending the save-the-dates.",
          emoji: "✅",
        },
        {
          title: "PDF Export",
          subtitle:
            "Generate professional reports with guest lists, budgets, vendor contacts, and schedules to share with your team.",
          emoji: "📄",
        },
      ],
    },
    useCases: {
      id: "use-cases",
      title: "Perfect for Every Occasion",
      subtitle:
        "Whatever you're celebrating, Event Stories keeps every detail in one place.",
      cards: [
        {
          emoji: "💍",
          title: "Weddings",
          subtitle:
            "From the guest list and seating to the budget and vendor contacts, keep your big day organized down to the last detail.",
        },
        {
          emoji: "🎂",
          title: "Birthday Parties",
          subtitle:
            "Plan kids' parties or milestone birthdays with task lists, RSVPs, and a photo timeline of the celebration.",
        },
        {
          emoji: "💼",
          title: "Corporate Events",
          subtitle:
            "Coordinate attendees, schedules, and vendors, then export a professional PDF to share with clients and your team.",
        },
        {
          emoji: "🍼",
          title: "Baby Showers",
          subtitle:
            "Track invites, gifts, and to-dos so you can focus on celebrating the new arrival.",
        },
        {
          emoji: "🥂",
          title: "Anniversaries & Reunions",
          subtitle:
            "Bring everyone together with a shared guest list, schedule, and a running budget you can keep an eye on.",
        },
        {
          emoji: "🎄",
          title: "Holiday Gatherings",
          subtitle:
            "Manage menus, guests, and tasks so hosting the holidays feels effortless instead of overwhelming.",
        },
      ],
    },
    demo: {
      id: "demo",
      title: "See it in action",
      subtitle:
        "Three short tours of the real app: set up your event and guests, keep track of the spending, and plan the day itself.",
      videos: [
        { src: "/videos/demo-1.mp4", poster: "/videos/poster-1.webp", label: "Event & guests" },
        { src: "/videos/demo-2.mp4", poster: "/videos/poster-2.webp", label: "Budget" },
        { src: "/videos/demo-3.mp4", poster: "/videos/poster-3.webp", label: "The day" },
      ],
    },
    gallery: {
      id: "gallery",
      title: "A Closer Look",
      subtitle:
        "Take a tour through Event Stories, from your event dashboard to the finished PDF report.",
      images: [
        { src: "/screenshots/projects-list.webp", caption: "All your events at a glance" },
        { src: "/screenshots/guest-list.webp", caption: "Guest lists with RSVP tracking" },
        { src: "/screenshots/seating-plan.webp", caption: "Drag guests to their seats" },
        { src: "/screenshots/schedule.webp", caption: "The run of show, hour by hour" },
        { src: "/screenshots/budget-overview.webp", caption: "Visual budget breakdown" },
        { src: "/screenshots/export-pdf.webp", caption: "Professional PDF export" },
      ],
    },
    faq: {
      id: "faq",
      title: "Frequently Asked Questions",
      qa: [
        {
          question: "Is Event Stories free to use?",
          answer:
            "Yes, it's free! We also offer a Premium Lifetime upgrade with more advanced features for serious event planners.",
        },
        {
          question: "Does the app work offline?",
          answer:
            "Absolutely! Event Stories is designed to work fully offline so you can access your events, guest lists, and budgets even without internet access - perfect for venue visits.",
        },
        {
          question: "Can I share events with others?",
          answer:
            "Yes! With iCloud sync your events stay up to date across your devices. You can also export professional PDF reports to share with co-planners, vendors, or your event team.",
        },
        {
          question: "How do I export reports?",
          answer:
            "Simply open your event, tap the export button, and choose PDF. Event Stories generates a professional report with your guest list, budget summary, vendor contacts, and schedule.",
        },
        {
          question: "What devices are supported?",
          answer:
            "Event Stories is currently available for iPhone and requires iOS 17.0 or later. We're focused on delivering the best possible experience on iOS first.",
        },
        {
          question: "Can I use Event Stories to plan a wedding?",
          answer:
            "Definitely. Weddings are one of the most popular uses - manage your guest list and RSVPs, plan seating, track the budget across categories, keep all your vendor contacts in one place, and build a timeline for the big day.",
        },
        {
          question: "Do I need to create an account?",
          answer:
            "No account is required. Event Stories works right out of the box and fully offline. If you want your events to stay in sync across your devices, you can optionally enable iCloud sync using your existing Apple account.",
        },
        {
          question: "Is my event data private?",
          answer:
            "Yes. Your events, guests, and budgets stay on your device and sync privately through your own iCloud account. We don't sell your data or use it for advertising.",
        },
        {
          question: "What's included in Premium Lifetime?",
          answer:
            "All the core planning tools are free to use. Premium Lifetime is a one-time purchase - never a subscription - that unlocks advanced features for serious event planners.",
        },
      ],
    },
    writing: {
      id: "writing",
      title: "Writing",
      subtitle:
        "Tips and guides for planning memorable events.",
    posts: [
        {
          slug: "baby-shower-budget",
          title: "How Much to Budget for a Baby Shower",
          description:
            "How much to budget for a baby shower? A line-by-line cost breakdown for a 20-guest home shower (US, 2026), with three budget tiers you can copy.",
          date: "2026-12-16",
          tags: ["baby shower", "baby shower budget", "party budget", "hosting"],
          readingTime: 8,
          author: "Robert Jensen",
        },
        {
          slug: "wedding-rsvp-deadline",
          title: "When Should a Wedding RSVP Deadline Be?",
          description:
            "Set your wedding RSVP deadline 3 to 4 weeks before the big day, a week before the caterer's final count. How to pick the date, print it, and chase replies.",
          date: "2026-12-09",
          tags: ["wedding rsvp deadline", "wedding invitations", "guest list", "RSVP reminders", "wedding planning"],
          readingTime: 9,
          author: "Robert Jensen",
        },
        {
          slug: "wedding-planning-spreadsheet",
          title: "Wedding Planning Spreadsheet: When It Works, When It Fails",
          description:
            "Set up a wedding planning spreadsheet that holds up, see where it breaks, and compare it fairly with a paper planner and the free planning apps.",
          date: "2026-12-02",
          tags: ["wedding planning spreadsheet", "wedding planning", "guest list", "wedding budget", "seating chart"],
          readingTime: 9,
          author: "Robert Jensen",
        },
        {
          slug: "plan-a-birthday-dinner",
          title: "Plan a Birthday Dinner: Who Pays, What to Budget",
          description:
            "Plan a birthday dinner that works: who pays, a $12–25 per person budget, portions by guest count, and a simple evening timeline you can copy.",
          date: "2026-11-25",
          tags: ["birthday dinner", "birthday party planning", "party budget", "dinner party"],
          readingTime: 9,
          author: "Robert Jensen",
        },
        {
          slug: "backyard-party-rain-plan",
          title: "Backyard Party Rain Plan: What to Do Before It Pours",
          description:
            "A backyard party rain plan you can build in a day: the forecast rules, the canopy to rent, the indoor room, and the steps to switch without losing the party.",
          date: "2026-11-18",
          tags: ["backyard party", "rain plan", "outdoor party", "party checklist"],
          readingTime: 9,
          author: "Robert Jensen",
        },
        {
          slug: "save-the-date-vs-wedding-invitation",
          title: "Save the Date vs Wedding Invitation: When to Send Each",
          description:
            "Save the date vs wedding invitation: when to send each, what goes on each one, and the timeline that keeps your RSVPs coming on time.",
          date: "2026-11-04",
          tags: ["save the dates", "wedding invitations", "wedding planning", "RSVP"],
          readingTime: 11,
          author: "Robert Jensen",
        },
        {
          slug: "surprise-30th-birthday-party",
          title: "Surprise 30th Birthday Party: Plan It, Keep It Secret",
          description:
            "Plan a surprise 30th birthday party that stays secret: who to tell, the arrival timing, what to tell guests to bring, and the budget question answered.",
          date: "2026-10-28",
          tags: ["surprise party", "milestone birthday", "birthday party planning", "party budget"],
          readingTime: 11,
          author: "Robert Jensen",
        },
        {
          slug: "first-birthday-party-checklist",
          title: "First Birthday Party Checklist That Works Around Nap Time",
          description:
            "A first birthday party checklist that works around nap time: who to invite, what to feed, and the wording for the awkward asks.",
          date: "2026-10-21",
          tags: [
            "first birthday",
            "kids birthday party",
            "party checklist",
            "toddler party",
          ],
          readingTime: 10,
          author: "Robert Jensen",
        },
        {
          slug: "wedding-registry-how-many-gifts",
          title: "How Many Gifts on a Registry? Size, Prices & Cash",
          description:
            "How many gifts on a registry? A simple household-based formula, the price points that matter, and the cash etiquette that actually works.",
          date: "2026-10-14",
          tags: ["wedding registry", "gift etiquette", "wedding planning", "cash gift"],
          readingTime: 10,
          author: "Robert Jensen",
        },
        {
          slug: "how-to-cut-wedding-guest-list",
          title: "How to Cut Wedding Guest List Politely",
          description:
            "How to cut wedding guest list politely: an A/B/C method, scripts for parents and plus-ones, and what each cut guest saves.",
          date: "2026-10-08",
          tags: ["wedding guest list", "wedding planning", "plus-ones", "wedding budget"],
          readingTime: 10,
          author: "Robert Jensen",
        },
        {
          slug: "how-much-food-per-person-for-a-party",
          title: "How Much Food Per Person for a Party",
          description:
            "How much food per person for a party: dinner, grazing, drinks, and kids' portions by guest count, so you buy enough.",
          date: "2026-10-07",
          tags: ["party food", "hosting", "party planning", "food quantities"],
          readingTime: 10,
          author: "Robert Jensen",
        },
        {
          slug: "wedding-reception-program",
          title: "How to Make Wedding Table Programs That Look Effortless",
          description:
            "A calm, step-by-step guide to making wedding table programs that look effortless — what to include, what to skip, and how to print them without the stress.",
          date: "2026-08-26",
          tags: ["wedding reception", "table programs", "reception details"],
          readingTime: 8,
          author: "Robert Jensen",
        },
        {
          slug: "wedding-under-10k",
          title: "How to Plan a Wedding Under $10k Without Cutting Corners",
          description:
            "A realistic line-by-line budget for a wedding under 10k — where the money goes, what to trim, and how to host a celebration that still feels like the big day.",
          date: "2026-08-19",
          tags: ["wedding budget", "budget wedding", "wedding under 10k", "wedding planning"],
          readingTime: 9,
          author: "Robert Jensen",
        },
        {
          slug: "wedding-cost-per-guest",
          title: "How Much Does a Wedding Cost Per Guest in 2026?",
          description:
            "A realistic breakdown of average wedding cost per guest in 2026, with real numbers by category, per-person food costs, and how to keep your budget from spiraling.",
          date: "2026-08-12",
          tags: ["wedding cost per guest", "wedding budget breakdown", "wedding expenses"],
          readingTime: 9,
          author: "Robert Jensen",
        },
        {
          slug: "baby-shower-planning-guide",
          title: "How to Host a Baby Shower: Step-by-Step Guide for First-Timers",
          description:
            "A stress-free baby shower planning guide for first-timers — from the guest list and registry to the day-of timeline, so you actually enjoy the party you're hosting.",
          date: "2026-08-05",
          tags: ["baby shower", "baby shower planning", "first-time host"],
          readingTime: 10,
          author: "Robert Jensen",
        },
        {
          slug: "dinner-party-timeline",
          title: "Dinner Party Timeline: Cook Everything and Still Sit Down",
          description:
            "A realistic dinner party timeline that actually lets you eat — from prep to the last guest's departure, so you cook everything and still sit down.",
          date: "2026-07-29",
          tags: ["dinner party", "party timeline", "event schedule"],
          readingTime: 9,
          author: "Robert Jensen",
        },
        {
          slug: "wedding-planning-checklist",
          title: "Wedding Planning Checklist for Beginners: Where to Start",
          description:
            "A clear, calm wedding planning checklist for beginners — a 12-month timeline, the first things to book, and how to keep everything from spiraling.",
          date: "2026-07-22",
          tags: ["wedding checklist", "beginner wedding planning", "wedding timeline"],
          readingTime: 11,
          author: "Robert Jensen",
        },
        {
          slug: "rsvp-no-shows",
          title: "RSVP No-Shows: What to Do When Guests Don't Reply",
          description:
            "RSVP no-shows happen to every host. Here's exactly what to do when guests don't reply, with polite follow-up scripts you can copy and paste.",
          date: "2026-07-17",
          tags: ["RSVP tracking", "guest list", "event planning"],
          readingTime: 8,
          author: "Robert Jensen",
        },
        {
          slug: "wedding-seating-chart",
          title: "How to Make a Wedding Seating Chart Without the Stress",
          description:
            "A practical, stress-free guide to making a wedding seating chart that your guests will actually enjoy — with zero awkward moments.",
          date: "2026-07-17",
          tags: ["seating chart", "wedding planning", "guest management"],
          readingTime: 9,
          author: "Robert Jensen",
        },
        {
          slug: "ultimate-event-budget-guide",
          title: "The Ultimate Guide to Event Budgets: How to Plan Without Stress",
          description:
            "A step-by-step guide to creating an event budget that actually works — from the first number you write down to the last receipt you file.",
          date: "2026-07-13",
          tags: ["budgeting", "planning", "guide"],
          readingTime: 8,
          author: "Robert Jensen",
        },
      ],
      allPostsLink: "/blog",
    },
    header: {
      eyebrow: "Party planner · iPhone",
      headline: "The party planner for your perfect event",
      subtitle:
        "Event Stories keeps the whole celebration in one place — guest lists and RSVPs, a budget that adds up, the schedule, your vendors, and a professional PDF to share when it all comes together.",
      screenshots: [
        "/screenshots/projects-list.webp",
        "/screenshots/guest-list.webp",
        "/screenshots/budget-overview.webp",
      ],
      rewards: [],
      usersDescription: "Free on the App Store · No account required · Works offline",
      // [start, end) word indices to italicise + underline. Word 5 is "perfect"
      // in "The party planner for your perfect event".
      headlineMark: [5, 6],
      programme: {
        title: "Run of show · Sample",
        caption: "One evening",
        items: [
          { time: "15:00", title: "Ceremony", note: "Garden terrace" },
          { time: "16:30", title: "Drinks reception", note: "62 guests" },
          { time: "19:00", title: "Dinner served", note: "Seating plan set" },
          { time: "22:00", title: "First dance", note: "Band on at 21:45" },
        ],
      },
    },
  },
  blog: {
    seo: {
      title: "Blog - Event Stories",
      description:
        "Tips, guides, and stories for planning memorable events. Budget tips, checklists, and planning advice.",
    },
    title: "Event Stories Blog",
    subtitle: "Tips and guides for planning memorable events.",
  },
  privacyPolicy: {
    seo: {
      title: "Privacy Policy - Event Stories",
      description: "Privacy Policy for Event Stories - Party Planner App",
    },
    content: `# Privacy Policy

**Effective Date:** January 2026

## Introduction

Welcome to Event Stories (the "App"). Robert Jensen ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and share your personal information when you use our App.

For the full privacy policy, please visit: [https://www.12f.dk/event-stories/privacy-policy/](https://www.12f.dk/event-stories/privacy-policy/)

## Contact Us

If you have any questions or concerns about this Privacy Policy, please contact us at:

Robert Jensen
Adjudantvaenget 12, 3520 Farum, Denmark
robert@12f.dk
+45 29475566

`,
  },
  cookiesPolicy: {
    seo: {
      title: "Cookies Policy - Event Stories",
      description: "Cookies Policy for Event Stories",
    },
    content: `# Cookies Policy

This website does not use cookies for tracking or advertising purposes.

## Contact Us

If you have any questions, please contact us at robert@12f.dk
`,
  },
  termsAndConditions: {
    seo: {
      title: "Terms and Conditions - Event Stories",
      description: "Terms and Conditions for Event Stories - Party Planner App",
    },
    content: `# Terms and Conditions

**Effective Date:** January 2026

## Introduction

Welcome to Event Stories (the "App"). These Terms and Conditions govern your use of the App provided by Robert Jensen ("we," "our," or "us"). By accessing or using our App, you agree to be bound by these Terms.

## Use of the App

### Eligibility
To use our App, you must be at least 4 years old (as per App Store rating).

### User Accounts
You are responsible for maintaining the confidentiality of your account and for all activities that occur under your account.

## Intellectual Property

All content and materials available on the App are the property of Robert Jensen and are protected by intellectual property laws.

## Disclaimers

The App is provided on an "as is" and "as available" basis. We make no warranties about the accuracy or completeness of the content.

## Governing Law

These Terms shall be governed by and construed in accordance with the laws of Denmark.

## Contact Us

If you have any questions about these Terms, please contact us at:

Robert Jensen
Adjudantvaenget 12, 3520 Farum, Denmark
robert@12f.dk
+45 29475566
`,
  },
};

export default templateConfig;
