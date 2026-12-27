export type Inline =
  | { kind: "text"; value: string }
  | { kind: "strong"; value: string }
  | { kind: "code"; value: string }
  | { kind: "link"; href: string; label: string };

export type Paragraph = Inline[];

export interface Section {
  heading: string;
  paragraphs: Paragraph[];
}

export interface PrivacyPolicyContent {
  title: string;
  description: string;
  h1: string;
  updated: string;
  lastUpdatedLabel: string;
  sections: Section[];
}

/**
 * Privacy Policy copy, one entry per locale.
 *
 * The prose is a technical draft and still needs legal review before it is
 * final (see the placeholder in `PrivacyPolicyContent.astro`). Both locales
 * must stay in sync: only the wording changes, never the structure.
 */
export const privacyPolicy: Record<"en" | "es", PrivacyPolicyContent> = {
  en: {
    title: "Privacy Policy | End to End Solutions",
    description:
      "How End to End Solutions handles data on this site: Google Analytics traffic measurement, cookies, and contact form submissions.",
    h1: "Privacy Policy",
    updated: "2026-12-27",
    lastUpdatedLabel: "Last updated",
    sections: [
      {
        heading: "Summary",
        paragraphs: [
          [
            {
              kind: "text",
              value:
                "This site is operated by End to End Solutions. It is a small marketing site with no accounts, no payments and no advertising network. We only collect what we need to answer you and to know which pages are useful.",
            },
          ],
        ],
      },
      {
        heading: "Traffic measurement",
        paragraphs: [
          [
            { kind: "text", value: "We use " },
            { kind: "strong", value: "Google Analytics 4 (GA4)" },
            {
              kind: "text",
              value:
                " to measure how visitors use the site — which pages are read, where they come from and roughly where they are located.",
            },
          ],
          [
            {
              kind: "text",
              value:
                "GA4 is loaded only after you accept analytics cookies through the consent banner. If you reject, or dismiss the banner without accepting, no analytics script is requested and no measurement cookies are written.",
            },
          ],
          [
            { kind: "text", value: "Your choice is stored in your browser's local storage (" },
            { kind: "code", value: "e2e_analytics_consent" },
            {
              kind: "text",
              value:
                ") so we do not ask you again on this device. To change it later, clear that entry in your browser's site data for this domain.",
            },
          ],
        ],
      },
      {
        heading: "Preferences stored in your browser",
        paragraphs: [
          [
            {
              kind: "text",
              value:
                "If you switch between the light and dark theme, we save your choice in your browser's local storage (",
            },
            { kind: "code", value: "e2e_theme" },
            {
              kind: "text",
              value:
                "). If you close the notice that offers the site in another language, we save that there too (",
            },
            { kind: "code", value: "e2e_lang_hint" },
            { kind: "text", value: ") so we don't show it again." },
          ],
          [
            {
              kind: "text",
              value:
                "This information stays on your device: the site does not send it to us, and we do not use it to identify you or measure your visit. You can delete it at any time from your browser's site data.",
            },
          ],
        ],
      },
      {
        heading: "Contact form",
        paragraphs: [
          [
            {
              kind: "text",
              value:
                "If you submit a form we keep what you enter in it so that we can reply: your name, email address, message and what it is about and, in the Neura early-access form, your phone number and the name of your page or business. This information is used only to answer your enquiry and is not sold or shared for marketing.",
            },
          ],
          [
            {
              kind: "text",
              value:
                "These details are processed through Web3Forms (a third-party processor), forwarded by email, and used only to reply to your inquiry. They are retained only as long as necessary to handle your message or to comply with legal obligations.",
            },
          ],
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          [
            {
              kind: "text",
              value:
                "Depending on where you live, you may have the right to access, correct or delete the data we hold about you, and to object to or restrict its processing. Requests can be sent to the contact address below and will be answered within a reasonable time.",
            },
          ],
        ],
      },
      {
        heading: "Third parties",
        paragraphs: [
          [
            {
              kind: "text",
              value:
                "Google Analytics is operated by Google LLC. Loading it transfers your IP address and usage data to Google, which processes it under its own privacy terms. The contact form submissions are processed by Web3Forms (a third-party service) and forwarded to us by email, used only to reply to your inquiry. No other third-party services are embedded on this site.",
            },
          ],
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          [
            { kind: "text", value: "Questions about this policy: " },
            {
              kind: "link",
              href: "mailto:contact@endtoendsolutions.dev",
              label: "contact@endtoendsolutions.dev",
            },
          ],
        ],
      },
    ],
  },
  es: {
    title: "Política de privacidad | End to End Solutions",
    description:
      "Cómo trata End to End Solutions los datos en este sitio: medición de tráfico con Google Analytics, cookies y envíos del formulario de contacto.",
    h1: "Política de privacidad",
    updated: "2026-12-27",
    lastUpdatedLabel: "Última actualización",
    sections: [
      {
        heading: "Resumen",
        paragraphs: [
          [
            {
              kind: "text",
              value:
                "Este sitio lo opera End to End Solutions. Es un sitio de marketing pequeño, sin cuentas, sin pagos y sin red publicitaria. Solo recopilamos lo que necesitamos para responderte y para saber qué páginas son útiles.",
            },
          ],
        ],
      },
      {
        heading: "Medición del tráfico",
        paragraphs: [
          [
            { kind: "text", value: "Usamos " },
            { kind: "strong", value: "Google Analytics 4 (GA4)" },
            {
              kind: "text",
              value:
                " para medir cómo los visitantes usan el sitio: qué páginas se leen, de dónde vienen y, a grandes rasgos, dónde se encuentran.",
            },
          ],
          [
            {
              kind: "text",
              value:
                "GA4 solo se carga después de que aceptas las cookies de analítica a través del banner de consentimiento. Si rechazas, o cierras el banner sin aceptar, no se solicita ningún script de analítica y no se escriben cookies de medición.",
            },
          ],
          [
            { kind: "text", value: "Tu elección se guarda en el almacenamiento local de tu navegador (" },
            { kind: "code", value: "e2e_analytics_consent" },
            {
              kind: "text",
              value:
                ") para no preguntarte de nuevo en este dispositivo. Para cambiarla más adelante, borra esa entrada en los datos del sitio para este dominio en tu navegador.",
            },
          ],
        ],
      },
      {
        heading: "Preferencias guardadas en tu navegador",
        paragraphs: [
          [
            {
              kind: "text",
              value:
                "Si cambias el tema claro u oscuro, guardamos tu elección en el almacenamiento local de tu navegador (",
            },
            { kind: "code", value: "e2e_theme" },
            {
              kind: "text",
              value:
                "). Si cierras el aviso que te ofrece el sitio en otro idioma, también lo guardamos ahí (",
            },
            { kind: "code", value: "e2e_lang_hint" },
            { kind: "text", value: ") para no volver a mostrártelo." },
          ],
          [
            {
              kind: "text",
              value:
                "Estos datos se quedan en tu dispositivo: no nos los envía el sitio ni los usamos para identificarte o medir tu visita. Puedes borrarlos cuando quieras desde los datos del sitio en tu navegador.",
            },
          ],
        ],
      },
      {
        heading: "Formulario de contacto",
        paragraphs: [
          [
            {
              kind: "text",
              value:
                "Si envías un formulario, guardamos lo que escribes en él para poder responderte: tu nombre, tu correo, tu mensaje y de qué se trata y, en el formulario para probar Neura, tu teléfono y el nombre de tu página o negocio. Esta información se usa solo para atender tu consulta y no se vende ni se comparte con fines de marketing.",
            },
          ],
          [
            {
              kind: "text",
              value:
                "Estos datos se procesan a través de Web3Forms (un proveedor externo), se reenvían por correo electrónico y se usan solo para responder a tu consulta. Se conservan únicamente el tiempo necesario para gestionar tu mensaje o para cumplir con obligaciones legales.",
            },
          ],
        ],
      },
      {
        heading: "Tus derechos",
        paragraphs: [
          [
            {
              kind: "text",
              value:
                "Según dónde vivas, puedes tener derecho a acceder, corregir o eliminar los datos que tenemos sobre ti, y a oponerte a su tratamiento o restringirlo. Puedes enviar tus solicitudes a la dirección de contacto que aparece abajo y se responderán en un plazo razonable.",
            },
          ],
        ],
      },
      {
        heading: "Terceros",
        paragraphs: [
          [
            {
              kind: "text",
              value:
                "Google Analytics lo opera Google LLC. Al cargarlo, tu dirección IP y tus datos de uso se transfieren a Google, que los trata conforme a sus propias condiciones de privacidad. Los envíos del formulario de contacto los procesa Web3Forms (un servicio externo) y nos los reenvía por correo electrónico, y se usan solo para responder a tu consulta. En este sitio no se integra ningún otro servicio externo.",
            },
          ],
        ],
      },
      {
        heading: "Contacto",
        paragraphs: [
          [
            { kind: "text", value: "Preguntas sobre esta política: " },
            {
              kind: "link",
              href: "mailto:contacto@endtoendsolutions.dev",
              label: "contacto@endtoendsolutions.dev",
            },
          ],
        ],
      },
    ],
  },
};
