# Rumeth Manmitha · Professional Portfolio

A standalone React portfolio for networking, infrastructure, and DevOps. The URL Shortener is one of the featured projects.

## Run locally

Use Node.js 22.12 or newer. In PowerShell or the VS Code terminal, open this folder and run:

```powershell
npm ci
npm run dev
```

Open the URL shown in the terminal. The ZIP also includes a prebuilt `dist/` directory that you can upload to a static web host. Use `npm run build` to generate the production site in `dist/`, or `npm run preview` to serve that build locally.

## Personalize it

- Edit `src/content.js` to change your profile, projects, skills, and project links.
- Add your verified email, GitHub and LinkedIn URLs to the `profile` object. Empty contact and project links are omitted from the page.
- Add your CV as `public/assets/cv.pdf`, then set `cv: './assets/cv.pdf'` in `src/content.js`.
- The supplied portrait is in `public/assets/rumeth-portrait.webp`. Its framing and CSS clip are in `src/styles.css`. If you replace the photo, adjust or remove the clip to suit the new image.
- To add or rename project categories, update the category list and artwork mapping in `src/main.jsx`.
- The references informed the site's structure. Udaya Chathuranga’s portfolio presents technical projects with diagrams and test evidence. Pathum Sanjaya Bandara’s portfolio groups projects by discipline and opens detailed case studies. This portfolio uses a responsive project grid and a scroll-linked workflow timeline.

## Deploy to Vercel

Push the extracted project folder to a new Git repository and import it into Vercel. Choose the Vite preset, use `npm run build` as the build command, and set the output directory to `dist`.
