# AutiAlly

AutiAlly is a web application under development to support autistic children, families, caregivers and educators through accessible digital tools. Its goal is to reduce barriers to everyday support and inclusive education.

## Project scope

The current source includes routes and components for:

- Mimi, daily schedules, reminders and daily logs
- Child profiles and weekly reports
- Educational modules, games and an education hub
- Screening, student and therapist support interfaces
- Kindergarten and creator dashboards
- Calm mode, language settings and guided tours
- Progressive web app installation and offline status indicators

These describe the source structure, not independently validated clinical outcomes or production readiness. AutiAlly is not a substitute for professional diagnosis or treatment.

## Technology

React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, Supabase and Firebase dependencies, and Vite PWA tooling.

## Local development

Install Node.js and npm, then run:

```sh
git clone https://github.com/afynk25/autially.git
cd autially
npm install
npm run dev
```

Use your own authorized development backend configuration. Never use production child records or commit private credentials. Backend configuration may be required for authenticated features.

```sh
npm run lint
npm run build
```

## Development roadmap

- Improve accessibility and low-stimulation interfaces.
- Review Malay and English localization.
- Expand automated tests and technical documentation.
- Audit authentication, authorization and child-data privacy.
- Document backend setup and reusable accessibility components.
- Establish clear licensing and contribution policies.

## Feedback and contributions

Use GitHub Issues to propose improvements or report reproducible non-sensitive bugs. Do not include children's personal information, credentials or private medical records. For security issues, avoid public disclosure of exploitable details.

## License and status

This is a public repository under active development. Public visibility alone does not grant an open-source license. Licensing terms must be confirmed by the maintainer before reuse or redistribution.
