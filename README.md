# PaperFlow

AI-enabled automated question paper generation with Bloom's Taxonomy-based difficulty analysis.

## Structure

```
├── frontend/       React + Vite + TypeScript + Tailwind CSS application
├── backend/        Backend service
├── project-docs/   Project documentation (PRD, architecture, design, rules, phases)
└── README.md
```

## Frontend

```bash
cd frontend
npm install
npm run dev       # Start the development server
npm run build     # Type-check and production build
npm run lint      # Lint with oxlint
npm run preview   # Preview the production build
```

For Google sign-in in local development, set `VITE_GOOGLE_CLIENT_ID` in the
frontend environment and the same public Web Client ID as `GOOGLE_CLIENT_ID`
in the backend environment. Add `http://127.0.0.1:5173` to the OAuth client's
authorized JavaScript origins. A Google Client Secret is not used.

## Documentation

See `project-docs/README.md` for the documentation reading order.
