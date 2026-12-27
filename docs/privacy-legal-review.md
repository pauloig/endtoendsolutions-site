# Privacy policy: draft for the legal review

Proposed text for three points the published policy (`src/lib/privacy-policy.ts`)
does not cover. **Not published**: it goes live after the legal review.

## 1. Server logs (new section, after the browser preferences)

Facts: the web server records IP address, date, requested page, referring page,
status and browser for every visit, whatever the choice on the banner. Logs are
kept on the DigitalOcean server. As of 2026-12-27 they have **no size or time
limit** (the proxy has entries since 2026-10-06), so `[PERIOD]` / `[PLAZO]` can
only be filled in after a limit is configured in `../edge-proxy`.

**EN: Server logs**

> Like most websites, our server records each request it receives: IP address, date and time, page requested, the page you came from and your browser type. This happens on every visit, whether or not you accept analytics cookies.
>
> We use these logs only to keep the site running and secure and to fix errors. We keep them for [PERIOD] and then delete them.

**ES: Registros del servidor**

> Como la mayoría de los sitios web, nuestro servidor registra cada solicitud que recibe: dirección IP, fecha y hora, página solicitada, página desde la que llegaste y tipo de navegador. Esto ocurre en cada visita, aceptes o no las cookies de analítica.
>
> Usamos estos registros solo para mantener el sitio funcionando y seguro, y para corregir errores. Los conservamos durante [PLAZO] y después los eliminamos.

## 2. Providers (replaces the last sentence of "Third parties" / "Terceros")

Facts: the site runs on a DigitalOcean server; form messages arrive in a Zoho
Mail mailbox. The current sentence says no other third-party service is embedded.

**EN**

> The site is hosted on servers of DigitalOcean, LLC, and our email, including the messages you send through the forms, is stored with Zoho Mail. No other third-party services are embedded on this site.

**ES**

> El sitio está alojado en servidores de DigitalOcean, LLC, y nuestro correo, incluidos los mensajes que envías por los formularios, se guarda en Zoho Mail. En este sitio no se integra ningún otro servicio externo.

## 3. Withdrawing consent (replaces the last sentence of "Traffic measurement" / "Medición del tráfico")

Facts: the policy tells the visitor to clear `e2e_analytics_consent`. That stops
Analytics from loading, but the `_ga` cookies already written stay. Clearing all
the site's data removes both.

**EN**

> To withdraw your consent or change your choice later, delete all the data your browser stores for this domain, including cookies. That removes your saved choice and any Google Analytics cookies already set (their names start with `_ga`), and the banner will ask you again.

**ES**

> Para retirar tu consentimiento o cambiar tu elección más adelante, borra todos los datos que tu navegador guarda de este dominio, incluidas las cookies. Así se eliminan tu elección guardada y las cookies de Google Analytics que ya se hayan creado (sus nombres empiezan por `_ga`), y el banner volverá a preguntarte.

## Questions for the lawyer

- How long may the server logs be kept?
- Is clearing the browser's data enough to withdraw consent, or does the site need a visible control, such as a "Cookie settings" link in the footer?
- Does the policy need the operator's legal name, address, legal bases or international transfers (Google, Web3Forms, DigitalOcean, Zoho)?
- Is the short cookie banner on phones enough? It does not name Google Analytics.
