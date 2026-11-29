# Hospital website + dashboards (frontend)

React + Vite + Tailwind.

```bash
npm install
npm run dev      # http://localhost:5173  (/api calls go to http://localhost:8000 by itself)
npm run build
```

Deploy on Vercel: set the Render address inside `vercel.json` (replace YOUR-BACKEND).
Shared dashboard code: `src/components/dashboard/` (one layout for admin, doctor and patient).
