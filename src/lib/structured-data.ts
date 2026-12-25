import { SITE_NAME } from "./analytics";

const SITE_URL = "https://endtoendsolutions.dev";
const PERSON_ID = `${SITE_URL}/#paulo`;
const ORGANIZATION_ID = `${SITE_URL}/#e2e`;
const WEBSITE_ID = `${SITE_URL}/#website`;

interface PageData {
  url: string;
  title: string;
  description: string;
  lang: "en" | "es";
  schema?: "neura";
}

export function structuredData({ url, title, description, lang, schema }: PageData): string {
  const software = {
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#neura`,
    name: "Neura",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url,
    description,
    author: { "@id": PERSON_ID },
  };

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Paulo Ismalej",
        jobTitle: "Senior full-stack engineer and software architect",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Guatemala City",
          addressCountry: "GT",
        },
        sameAs: [
          "https://www.linkedin.com/in/pauloig",
          "https://github.com/pauloig",
        ],
        worksFor: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: SITE_NAME,
        url: SITE_URL,
        founder: { "@id": PERSON_ID },
        areaServed: "Worldwide",
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        inLanguage: ["en", "es"],
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: lang,
        isPartOf: { "@id": WEBSITE_ID },
      },
      ...(schema === "neura" ? [software] : []),
    ],
  };

  // Keeps a "</script>" inside a title or description from closing the tag.
  return JSON.stringify(graph).replace(/</g, "\\u003c");
}
