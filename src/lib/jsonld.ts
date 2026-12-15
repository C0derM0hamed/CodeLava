import { appUrl, absoluteUrl } from "./seo";

const organizationId = new URL("/#organization", appUrl).toString();
const websiteId = new URL("/#website", appUrl).toString();

export function organizationJsonLd({
  logo,
  sameAs = [],
  email,
  telephone,
  description = "Ignix designs and builds custom web apps, mobile apps, e-commerce platforms, UI/UX, and AI automation around measurable business KPIs for clients in Egypt, the Gulf & worldwide.",
}: {
  logo?: string;
  sameAs?: string[];
  email?: string;
  telephone?: string;
  description?: string;
} = {}) {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    "@id": organizationId,
    name: "Ignix",
    alternateName: "إجنكس",
    description,
    url: absoluteUrl("/"),
    logo: logo ? absoluteUrl(logo) : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
    email,
    telephone,
    address: {
      "@type": "PostalAddress",
      addressCountry: "EG",
    },
    areaServed: [
      { "@type": "Place", name: "Worldwide" },
      { "@type": "Country", name: "Egypt" },
      { "@type": "Country", name: "Saudi Arabia" },
      { "@type": "Country", name: "United Arab Emirates" },
      { "@type": "Continent", name: "Europe" },
      { "@type": "Country", name: "United States" },
    ],
    knowsAbout: [
      "Web Development",
      "Mobile App Development",
      "E-Commerce Development",
      "UI/UX Design",
      "AI Integration & Automation",
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: telephone || undefined,
        email: email || undefined,
        availableLanguage: ["English", "Arabic"],
        areaServed: ["EG", "SA", "AE", "US", "EU"],
        url: absoluteUrl("/en/contact"),
      },
    ],
  };
}

export function websiteJsonLd({ url = "/", language = ["en", "ar"] }: { url?: string; language?: string | string[] } = {}) {
  return {
    "@context": "https://schema.org", "@type": "WebSite", "@id": websiteId,
    name: "Ignix", url: absoluteUrl(url), inLanguage: language, publisher: { "@id": organizationId },
  };
}

type PageData = { title: string; description?: string; url: string; language: string; image?: string };
function pageJsonLd({ title, description, url, language, image }: PageData) {
  return {
    name: title, description, url: absoluteUrl(url), inLanguage: language,
    image: image ? absoluteUrl(image) : undefined,
  };
}

export function serviceJsonLd(data: PageData & { serviceType?: string }) {
  return {
    "@context": "https://schema.org", "@type": "Service", ...pageJsonLd(data),
    serviceType: data.serviceType, provider: { "@id": organizationId },
  };
}

export function caseStudyJsonLd(data: PageData) {
  return {
    "@context": "https://schema.org", "@type": "CreativeWork", ...pageJsonLd(data),
    genre: "Case study", creator: { "@id": organizationId },
  };
}

export function blogPostingJsonLd(data: PageData & { datePublished?: string | null; dateModified?: string | null; author?: string }) {
  return {
    "@context": "https://schema.org", "@type": "BlogPosting", ...pageJsonLd(data), headline: data.title,
    datePublished: data.datePublished ?? undefined, dateModified: data.dateModified ?? undefined,
    author: data.author ? { "@type": "Person", name: data.author } : { "@id": organizationId },
    publisher: { "@id": organizationId }, mainEntityOfPage: absoluteUrl(data.url),
  };
}

export function faqPageJsonLd(faqs: { question: string; answerHtml: string }[]) {
  return {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answerHtml }) => ({
      "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answerHtml },
    })),
  };
}

export function breadcrumbListJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, url }, index) => ({
      "@type": "ListItem", position: index + 1, name, item: absoluteUrl(url),
    })),
  };
}

export { JsonLd } from "./jsonld-script";
