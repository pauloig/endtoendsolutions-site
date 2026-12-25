import { useId, useState, type FormEvent } from "react";
import { buttonClass } from "../lib/buttons";

type Status = "idle" | "sending" | "success" | "error";

// Sent as is to Web3Forms, so the inbox reads the same for both locales.
const TOPICS = ["Project", "Role", "Neura"] as const;
type Topic = (typeof TOPICS)[number];

type Variant = "contact" | "neura";
type FieldName = "name" | "phone" | "email" | "business" | "message";

type Field = {
  name: FieldName;
  type?: "text" | "tel" | "email";
  autoComplete?: string;
  optional?: boolean;
};

const FIELDS: Record<Variant, Field[]> = {
  contact: [
    { name: "name", autoComplete: "name" },
    { name: "email", type: "email", autoComplete: "email" },
  ],
  neura: [
    { name: "name", autoComplete: "name" },
    { name: "phone", type: "tel", autoComplete: "tel" },
    { name: "email", type: "email", autoComplete: "email", optional: true },
    { name: "business", autoComplete: "organization" },
  ],
};

const SUBJECTS: Record<Variant, string> = {
  contact: "New contact from endtoendsolutions.dev",
  neura: "Neura early access",
};

type Messages = {
  name: string;
  phone: string;
  email: string;
  business: string;
  message: string;
  optional: string;
  neuraSend: string;
  neuraSuccess: string;
  send: string;
  sending: string;
  sent: string;
  success: string;
  error: string;
  required: string;
  invalidEmail: string;
  fallbackPrefix: string;
  fallbackSuffix: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  messagePlaceholder: string;
  topic: string;
  topics: Record<Topic, string>;
};

const MESSAGES: Record<"en" | "es", Messages> = {
  en: {
    name: "Name",
    phone: "WhatsApp or phone",
    email: "Email",
    business: "Your page or business",
    optional: "(optional)",
    neuraSend: "Request early access",
    neuraSuccess: "Got it, your request is in. I'll reply within two business days.",
    message: "Message",
    send: "Send message",
    sending: "Sending...",
    sent: "Message sent",
    success: "Message sent",
    error: "Something went wrong. Please try again or email us directly.",
    required: "This field is required",
    invalidEmail: "Please enter a valid email address",
    fallbackPrefix: "The contact form is not configured. Please email",
    fallbackSuffix: "directly.",
    namePlaceholder: "Ada Lovelace",
    emailPlaceholder: "you@company.com",
    messagePlaceholder: "What are you building, and where does it get stuck?",
    topic: "What is this about?",
    topics: { Project: "A project", Role: "A role", Neura: "Neura" },
  },
  es: {
    email: "Correo electrónico",
    name: "Nombre",
    phone: "WhatsApp o teléfono",
    business: "Tu página o negocio",
    optional: "(opcional)",
    neuraSend: "Quiero probar Neura",
    neuraSuccess: "Listo, recibí tu solicitud. Te escribo en un máximo de dos días hábiles.",
    message: "Mensaje",
    send: "Enviar mensaje",
    sending: "Enviando…",
    sent: "Mensaje enviado",
    success:
      "¡Gracias! Recibí tu mensaje y te responderé en un máximo de dos días hábiles.",
    error:
      "No pude enviar tu mensaje. Inténtalo de nuevo o escríbeme a contacto@endtoendsolutions.dev.",
    required: "Este campo es obligatorio",
    invalidEmail: "Introduce un correo electrónico válido",
    fallbackPrefix: "El formulario de contacto no está configurado. Escríbeme a",
    fallbackSuffix: "directamente.",
    namePlaceholder: "Ada Lovelace",
    emailPlaceholder: "tu@empresa.com",
    messagePlaceholder: "¿Qué estás construyendo y qué te está frenando?",
    topic: "¿De qué se trata?",
    topics: { Project: "Un proyecto", Role: "Un puesto", Neura: "Neura" },
  },
};

const fieldClass =
  "w-full rounded-md border border-field bg-surface px-3 py-2.5 text-sm text-ink " +
  "placeholder:text-muted focus:border-accent focus:outline-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const labelClass = "block text-sm font-semibold text-ink";

interface Props {
  /**
   * Page locale. Passed in so the server-rendered markup (this island is
   * `client:visible`, so it is SSR'd at build time where `document` does not
   * exist) already matches the page language instead of flashing English.
   */
  locale?: "en" | "es";
  variant?: Variant;
}

export default function ContactForm({ locale = "en", variant = "contact" }: Props) {
  const formId = useId();
  const statusId = useId();

  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});

  // Locale comes from the page via props so SSR and hydration agree.
  const messages = MESSAGES[locale];
  const isNeura = variant === "neura";
  const fields = FIELDS[variant];
  const placeholders: Partial<Record<FieldName, string>> = isNeura
    ? {}
    : {
        name: messages.namePlaceholder,
        email: messages.emailPlaceholder,
        message: messages.messagePlaceholder,
      };

  const accessKey = import.meta.env.PUBLIC_WEB3FORMS_ACCESS_KEY || "";

  const validateForm = (form: HTMLFormElement): boolean => {
    const formData = new FormData(form);
    const found: Partial<Record<FieldName, string>> = {};

    for (const field of [...fields, { name: "message" } as Field]) {
      const value = String(formData.get(field.name) ?? "").trim();
      if (!value) {
        if (!field.optional) found[field.name] = messages.required;
      } else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        found[field.name] = messages.invalidEmail;
      }
    }

    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;

    if (!validateForm(form)) {
      return;
    }

    if (!accessKey) {
      setStatus("error");
      return;
    }

    setStatus("sending");

    try {
      const formData = new FormData(form);
      formData.append("access_key", accessKey);
      formData.append("subject", SUBJECTS[variant]);

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setStatus("success");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  const isDisabled = status === "sending";

  if (!accessKey) {
    const mailto = locale === "es" ? "contacto@endtoendsolutions.dev" : "contact@endtoendsolutions.dev";
    return (
      <div className="grid gap-5">
        <p className="text-sm text-muted" aria-live="polite">
          {messages.fallbackPrefix}{" "}
          <a href={`mailto:${mailto}`} className="font-semibold text-accent underline underline-offset-2 hover:text-accent-ink">
            {mailto}
          </a>{" "}
          {messages.fallbackSuffix}
        </p>
      </div>
    );
  }

  const controlProps = (name: FieldName) => ({
    id: `${formId}-${name}`,
    name,
    disabled: isDisabled,
    placeholder: placeholders[name],
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${formId}-${name}-error` : undefined,
  });

  const errorMessage = (name: FieldName) =>
    errors[name] && (
      <p id={`${formId}-${name}-error`} className="mt-1 text-xs text-danger" aria-live="polite">
        {errors[name]}
      </p>
    );

  return (
    <form onSubmit={handleSubmit} className="grid gap-5" aria-describedby={statusId} noValidate>
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

      {!isNeura && (
        <fieldset disabled={isDisabled}>
          <legend className={labelClass}>{messages.topic}</legend>
          <div className="mt-1.5 flex flex-wrap gap-x-6">
            {TOPICS.map((topic, index) => (
              <label key={topic} className="inline-flex items-center gap-2 py-1.5 text-sm text-ink">
                <input
                  type="radio"
                  name="topic"
                  value={topic}
                  defaultChecked={index === 0}
                  className="h-4 w-4 shrink-0 appearance-none rounded-full border border-field bg-surface checked:border-5 checked:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                />
                {messages.topics[topic]}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name}>
            <label htmlFor={`${formId}-${field.name}`} className={labelClass}>
              {messages[field.name]}
              {field.optional && ` ${messages.optional}`}
            </label>
            <input
              {...controlProps(field.name)}
              type={field.type ?? "text"}
              autoComplete={field.autoComplete}
              required={!field.optional}
              className={`mt-1.5 ${fieldClass}`}
            />
            {errorMessage(field.name)}
          </div>
        ))}
      </div>

      <div>
        <label htmlFor={`${formId}-message`} className={labelClass}>
          {messages.message}
        </label>
        <textarea
          {...controlProps("message")}
          rows={isNeura ? 4 : 5}
          required
          className={`mt-1.5 resize-y ${fieldClass}`}
        />
        {errorMessage("message")}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isDisabled}
          className={buttonClass(
            "primary",
            "px-5 py-3 disabled:cursor-not-allowed disabled:opacity-60",
          )}
        >
          {status === "sending" ? messages.sending : status === "success" ? messages.sent : isNeura ? messages.neuraSend : messages.send}
        </button>

        <p id={statusId} role="status" aria-live="polite" className="text-sm text-muted">
          {status === "success" && (isNeura ? messages.neuraSuccess : messages.success)}
          {status === "error" && messages.error}
          {status === "sending" && messages.sending}
          {status === "idle" && ""}
        </p>
      </div>
    </form>
  );
}
