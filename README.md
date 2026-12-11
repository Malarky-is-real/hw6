# Portfolio Site — SSG & Web Component Exercise

## Build and Preview Instructions

* **Node Version Tested:** Node `v26` (`engines` requires `>=22.23.4`)
* **Install Dependencies:** `npm install`
* **Build Site:** `npm run build`
* **Preview Production Build:** `npm run preview`
* **Generated Output Folder:** `dist/`

---

## Rebuild Checks (Parts 1 and 2)

* **Shared Layout & Includes:**
  * Header: `src/layouts/headerLayout.astro`
  * Navigation: `src/layouts/navLayout.astro`
  * Footer: `src/layouts/footLayout.astro`
  * Global Stylesheet: `public/styles/style.css`
* **Collection Source:** `src/content/projects/` (configured in `src/content.config.ts` and rendered via `src/pages/projects/[slug].astro`)

### Deployed Verification Links
* **Pages Affected by a Shared Layout Edit:**
  * Repository: https://github.com/Malarky-is-real/hw6
  * Homepage: https://cse134bfinal.netlify.app/
  * About Me: https://cse134bfinal.netlify.app/aboutme
  * Personal Page: https://cse134bfinal.netlify.app/personal
* **Pages Affected by Adding a Collection Entry:**
  * Projects Index Page: https://cse134bfinal.netlify.app/projects
  * Newly Added Project Detail Page: https://cse134bfinal.netlify.app/projects/desktop-pet/
  * 
---

## Portfolio Walkthrough

### Part 1 — Audience, Navigation & Architecture

1. **Who is your site for, and what is one task a visitor comes to do?**
   My site is for anyone interested in who I am both professionally and personally. A friend might visit to read up on my newest favorite Digimon or find a card I am interested in as a gift. A recruiter might visit to review my hardware/IT experience and see how I have applied it in real projects.

2. **Starting at your deployed homepage, which links and controls would the visitor use?**
   On the homepage, a visitor can first use the dark mode toggle to make reading easier. A recruiter interested in my work experience can navigate  to the **Portfolio** or **Projects** links, while a visitor interested in my personal hobbies can select the **Personal** link to read about my favorite movie scene or Digimon collection.

3. **Why did you place the Web Component where you did? How does it help with that task?**
   I placed `<digimon-showcase>` on the **Personal** page directly beneath my favorite Digimon cards. Seeing my favorite cards first gives context, and the interactive component lets visitors cycle through featured characters to inspect their official information in both English and Japanese.

4. **Which files define the shared layout, page content, and component?**
   * **Shared Layout & Styles:** `src/layouts/headerLayout.astro`, `src/layouts/navLayout.astro`, `src/layouts/footLayout.astro`, and `public/styles/style.css`.
   * **Page Content:** `src/pages/index.astro` (Homepage), `src/pages/aboutme.astro` (About Me), `src/pages/portfolio.astro` (Portfolio), `src/pages/personal.astro` (Personal), `src/pages/projects/index.astro` (Projects index), and `src/pages/projects/[slug].astro` (individual project detail template).
   * **Web Component Script:** `public/scripts/customElem.js` (defines the `digimon-showcase` custom element).

5. **What does the generator produce at build time? What happens in the browser when the visitor uses the component?**
   * **Build Time:** Astro compiles the `.astro` templates, injects shared components (header, navigation, footer) into each template, reads the Markdown content collection to generate individual project pages, and outputs static HTML, CSS, and JavaScript files into the `dist/` folder.
   * **Runtime:** In the browser, the script swaps `.jsOff` classes to `.jsOn`, initializes `<digimon-showcase>` in `connectedCallback()`, reads the saved language preference from `localStorage`, fetches character data from `digi-api.com` (caching responses in `digimonCache`), and updates the card DOM whenever the user clicks **Next Digimon** or toggles the language switcher.

---

### Part 2 — Junior Front-End Developer Walkthrough (0–1 Year)

1. **How the code works and how it was verified:**
   * **How it works:** When `<digimon-showcase>` loads, `connectedCallback()` builds the card's internal elements and sets initial `desclang` and `currentmon` attributes. Changing either attribute triggers `attributeChangedCallback()`, which either swaps the description text using cached API data (`getDescriptionByLang`) or runs `renderDigimon()` to fetch and populate the next character.
   * **Verification:**
     1. *Functional Loading* Loaded the component, stepped through the Digimon list, toggled between `US` and `JPN` descriptions, and reloaded the page to confirm `localStorage` preserved the last used language.
     2. *API Failure Handling:* Simulated a failed API request and verified that fallback error text appears along with a live status alert and a working **Retry** button.
     3. *JavaScript Disabled:* Disabled JavaScript in browser DevTools and confirmed the custom element stays hidden while the `<noscript>` fallback explains what the widget displays and why it is unavailable.

---

### Part 3 — Progressive Enhancement vs. Graceful Degradation

1. **How do progressive enhancement and graceful degradation differ? Where does your site illustrate either approach?**
   * **Progressive Enhancement** builds a working base in HTML then layers CSS and JavaScript on top so core content remains visible if upper layers fail. Most of my site demonstrates this: pages like the Homepage and Projects collection render full text and navigation in plain (and ugly) HTML even if CSS or JavaScript is disabled.
   * **Graceful Degradation** starts with a interactive feature and adds safety nets so failures do not break the user experience. My `<digimon-showcase>` Web Component demonstrates this as relying JavaScript and an external API (`digi-api.com`) is not always trustworthy, and as such, degrades safely with clear error messaging and a retry control if the API fails, and falls back to a `<noscript>` explanation if JavaScript is turned off.

---

### Part 4 — Reliability & AI Code Review

1. **The API Is Frequently Unavailable. How would you keep the page useful and make clear whether any displayed data is current? How would your component decide what to show when a request fails?**
   * **Keeping the page useful & indicating currency:** Because Digimon lore and stats rarely change, I would bundle a static local JSON fallback containing the names, levels, attributes, and both `US` and `JPN` descriptions for the 5 featured Digimon. When live data fails, the `aria-live` status banner would explicitly notify the user that cached/local backup data is being shown due to an API outage, along with a *"Last updated"* date stamp.
   * **Failure decision logic:** Inside `getDigimonData()` / `renderDigimon()`, if `fetch()` throws a network error or returns a non-OK HTTP status (`!response.ok`), the `catch` block would check whether in-memory `digimonCache` has an entry for that Digimon first; if not, it would load the bundled local fallback record, display the offline notice and **Retry** button, and only show a complete unavailable message if neither cache nor local data exists.

2. **AI Maintainability Review & Reflection:**
   * **Reflection:** The AI reviewer recommended replacing positional `querySelectorAll('p')` indexing (`paragraphs[0]`, `paragraphs[1]`, `paragraphs[2]`) with explicit CSS classes (such as `.digiLevel`, `.digiAttribute`, and `.digiDesc`) on the elements created inside `connectedCallback()`. I agree with this recommendation—relying on array indices is fragile because inserting a single `<p>` tag above or between those elements would silently overwrite the wrong field. Before changing the visual styling, I would add the explicit classes while keeping the existing layout identical, then verify that cycling Digimon, toggling `US`/`JPN` descriptions, and triggering the API error/retry states still update the exact right fields.

   ![Screenshot 1](readME/image-1.png)
   ![Screenshot 2](readME/image-2.png)
   ![Screenshot 3](readME/image-3.png)

---


