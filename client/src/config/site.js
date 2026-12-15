// Single place for company details, LMS config, and external links. Empty link = shown as "coming soon" / pending verification.
export const SITE = {
  content: {
    hero: {
      title: "Turning Visions into Pinnacles of Success.",
      subtitle:
        "Building spaces, empowering learning and connecting talent with opportunities through innovative solutions.",
    },
    about: {
      vision: "A trusted name where design, learning and careers meet.",
      mission:
        "Innovative solutions across architecture, education and employment, delivered with care.",
      values: ["Integrity", "Craftsmanship", "Learning", "Growth"],
    },
    cta: { headline: "Have an Idea? Let's Turn It into Reality." },
    whyChoose: [],
  },
  name: "Novacrest Developers",
  tagline: "Turning Visions into Pinnacles of Success.",
  email: "novacrestdevelopers@gmail.com",
  phone: "+91 78421 56188",
  phoneHref: "tel:+917842156188",
  website: "www.novacrestdevelopers.com",
  websiteUrl: "https://www.novacrestdevelopers.com/",
  social: { linkedin: "", instagram: "", facebook: "" },
  lms: {
    provider: "Classplus / MyInstitute",
    organizationName: "Novacrest Developers",
    organizationCode: "IEDOJF",
    // Set to your officially mapped Classplus custom domain (e.g. 'https://learn.novacrestdevelopers.com') once CNAME/DNS mapping is active.
    customDomainUrl: "",
    appStoreUrl: "https://apps.apple.com/in/app/myinstitute/id1472483563",
    // Keep empty until the official Android Play Store listing is verified.
    playStoreUrl: "",
  },
  appLinks: {
    playStore: "",
    appStore: "https://apps.apple.com/in/app/myinstitute/id1472483563",
    openApp: "",
  },
};

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/architecture", label: "Architectural Services" },
  { to: "/edtech", label: "EdTech Platform" },
  { to: "/careers", label: "Career Hub" },
  { to: "/contact", label: "Contact Us" },
];
