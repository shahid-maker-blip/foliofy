# Foliofy

A free website where anyone can make a portfolio and get a link to put on their CV. No coding needed.

**Live site:** https://foliofy-alpha.vercel.app

![Foliofy home page](docs/home.jpg)

## What it does

- **30 themes** for different kinds of work, each a full web page with its own artwork and animation
- **Easy to fill in**: answer 10 short questions, or upload a CV (PDF or Word) and check the result
- **Own address**: each portfolio gets a public link that opens without logging in
- **English and Urdu** on the same link
- **30-second view** for employers who are short of time
- **CV as a PDF**, made from the same details
- **Messages** from visitors open in WhatsApp or email, addressed to the page owner
- **Sharing tools**: a preview picture for WhatsApp and LinkedIn, and a QR code
- **Visit count** for the whole site, shown on rolling number tiles on the home page (one per browser per day)
- **Accounts and admin**: visit counts and messages for users; themes, pages and reports for the admin

## Screenshots

The people shown are made up.

### Choose a theme
![Theme gallery](docs/themes.jpg)

### Answer simple questions
The page fills itself in on the right as you go.

![Step-by-step questions](docs/questions.jpg)

### Edit and preview
![Portfolio editor with a live preview](docs/editor.jpg)

### Publish
![A published portfolio](docs/portfolio.jpg)

| Urdu version | Picture shown when the link is shared |
| --- | --- |
| ![The same portfolio in Urdu](docs/portfolio-urdu.jpg) | ![Link preview card](docs/link-card.jpg) |

### On a phone
![Portfolio, projects, 30-second view and questions on a phone](docs/phones.jpg)

### CV as a PDF
![Part of a CV made from the portfolio details](docs/cv-pdf.jpg)

## Built with

| Part | Tools |
| --- | --- |
| Pages | HTML, CSS and JavaScript (no framework, no build step) |
| Animation | GSAP and ScrollTrigger |
| Server | Vercel functions (Node.js) |
| Login, database, files | Supabase (PostgreSQL with row level security) |
| CV reading and making | PDF.js and jsPDF, in the browser |

## Folders

```
public/     the website: pages, styles, scripts and themes
api/        server functions: published pages, messages, visits
supabase/   database setup
test/       database and CV reader tests, and a local copy of the site
docs/       screenshots for this file
```

## Put it online

### 1. Supabase
1. Create a free project at supabase.com and wait until it is ready.
2. Open **SQL Editor**, paste everything from `supabase/setup.sql` and press **Run**.
3. In the project's API settings, copy the **Project URL** and the **publishable key** (called the anon key in older projects). Never use the secret or service_role key here.

### 2. Vercel
1. Import this GitHub repository. Keep the framework preset on **Other**.
2. Add two environment variables, then deploy:
   - `SUPABASE_URL`: the Project URL
   - `SUPABASE_PUBLISHABLE_KEY`: the publishable key
3. If you add them after the first deploy, press **Redeploy**.

### 3. Login settings in Supabase
1. **Authentication > URL Configuration**: set **Site URL** to your Vercel address. Under **Redirect URLs** add the same address followed by `/**`.
2. **Email login**: Supabase's built-in email only reaches members of your own Supabase team. Until you add an email service under **SMTP Settings**, turn off **Confirm email** in the Email provider. "Forgot password" emails also need that email service.
3. **Google login**: in Google Cloud Console create an OAuth client (type: Web application). Add the callback address shown on Supabase's Google provider page as an authorized redirect URI. Copy the client ID and secret into Supabase and turn Google on. The Google button hides itself while this is off.

### 4. Make yourself the admin
Create an account on your own site first. Then run this in the SQL Editor with your email:

```sql
insert into public.admins select id from auth.users where email = 'you@example.com';
```

Open `/admin` on your site.

## Everyday jobs
- **Add or price a theme**: `/admin` > Add a theme. The price is a label only; the site does not take payments.
- **Hide a bad page**: `/admin` > Published pages > Hide.
- **Add a completely new layout**: add an entry to `public/js/themes.js`, its look to `SKINS` in `public/js/web.js`, its opening picture to `public/js/scenes.js`, and any extra styles to `public/css/web.css`. Movement and interactive parts are in `public/js/live.js`.
- **Animations** use GSAP and ScrollTrigger (`public/vendor`), under GreenSock's standard licence: https://gsap.com/standard-license

## Good to know
- Free Supabase projects pause after a week with little activity. `vercel.json` opens `/api/ping` once a day to help keep it active. If it still pauses, restore it from the Supabase dashboard.
- Free storage is 1 GB, shared by all photos and CVs.
- Everything on a published page is public, including the email address.

## Test on a computer
```
cd test && npm install && npm test   # database rules and CV reader
npm run dev                          # the whole site at http://localhost:4100
```

## How a few parts work

- **Reading a CV**: `public/js/cvdoc.js` reads PDF and Word files by layout (columns, bold text, dates beside entries); `public/js/cvread.js` reads pasted text. Sections such as interests and awards go to "More".
- **Step-by-step questions**: `public/js/guide.js`. Questions are in the `ST` list, suggested skills in `IDEAS`.
- **CV as a PDF**: `public/js/cvpdf.js`, made in the browser with jsPDF and Noto Sans (Latin, Greek and Cyrillic letters only, so no Urdu yet).
- **Picture shown when a link is shared**: `public/js/card.js`. It is made and uploaded each time someone publishes. `public/share.jpg` is used for the site itself.
- **Messages from visitors**: the form opens WhatsApp or email addressed to the page owner (`public/js/page.js`). A copy goes to their Foliofy account when the visitor gives an email address.

## Author

Made by Shahid Raza ([shahid-maker-blip](https://github.com/shahid-maker-blip)), with the help of AI tools.
