# VTU 2022 Utility Hub

SGPA, CGPA, and 85% Attendance Buffer Calculator built for VTU 2022 Scheme students, with direct VTU Results (`results.vtu.ac.in`) extraction and Revaluation/Makeup merging.

## Features
- **Routes**: `/sgpa`, `/cgpa`, `/attendance`, and `/health`
- **Semester & Stream Presets**: Pre-populated VTU 2022 Scheme subjects & credits across Semesters 1–8 (`CSE/ISE/AI&ML`, `ECE/EEE`, `Mechanical`, `Civil`), plus a slide-in **Subject Picker by Code**.
- **Direct VTU Results Fetcher**: Loads active exam portals (Regular, Revaluation, Summer/Makeup) and proxies the live VTU CAPTCHA via stateless serverless functions (`api/vtu/*`).
- **Revaluation & Makeup Merging**: Automatically updates failed subjects and recalculates SGPA using VTU's pass-supersedes-fail and best-of-marks rules.

## Run Locally
```bash
npm start
```
Then open `http://localhost:3000/sgpa`.

## Deploy on Vercel
1. **Using Vercel CLI**:
   ```bash
   npx vercel --prod
   ```
2. **Using GitHub + Vercel Dashboard**:
   - Push this folder to a GitHub repository.
   - Import the repo in [vercel.com/new](https://vercel.com/new) (Framework Preset: **Other**).
   - Click **Deploy** — `vercel.json` handles `/sgpa`, `/cgpa`, `/attendance`, `/health`, and the `api/` serverless functions automatically.
"# vtu-calculator" 
