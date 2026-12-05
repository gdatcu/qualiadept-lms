# Session 7: GUI Testing – Testing the Graphical User Interface

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-7-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: What GUI Testing Is and Why First Impressions Matter 🖼️

::: info 🧠 Perspective
So far we have learned to think like detectives (Session 1), to plan a testing campaign (Session 2), to find defects in documents before any code exists (Session 3), to organise our work in Jira (Session 4) and to design smart tests with black-box and white-box techniques (Sessions 5 and 6). With Module 3 we go down into the technical layers of a web application. Our first stop is the layer everyone sees: the graphical interface. It is the product's "shop window", and users form an opinion about an application within seconds, often before they press the first button.
:::

### 1.1 The graphical interface – where the product meets the human

A graphical user interface (GUI) is everything the user sees and touches: windows, buttons, text fields, menus, icons, error messages, colours and fonts. Behind it there may be hundreds of services, databases and sophisticated algorithms, but for the ordinary user **the interface is the application**. If a button is cut in half, if an error message appears in English inside a Romanian application, or if white text on a yellow background cannot be read, the user does not think "a CSS defect". The user thinks: "this application is badly made".

GUI testing is the activity of checking that the graphical interface looks and behaves according to the requirements, the design specifications (Figma mock-ups, style guides) and the reasonable expectations of the user. It covers two large dimensions:

- **The visual dimension (*look*)**: alignment, spacing, colours, fonts, images, icons, consistency between pages, correct display on screens of different sizes.
- **The behavioural dimension of the interface (*feel*)**: what happens when you click, when you hover, when you navigate with the keyboard, when a field is invalid, when a page loads slowly, when a modal window appears.

> 💡 **Did you know?** Eye-tracking studies and research on how people perceive web pages show that users form a first visual impression of a site within a fraction of a second. The exact figures differ from study to study, but the conclusion is the same: visual appearance influences trust before the user reads a single word.

### 1.2 UI, UX and GUI – three terms that are often confused

In meetings you will often hear UI, UX and GUI used as synonyms. As a tester, it is worth knowing the differences, because they tell you what kind of defect you are reporting and to whom.

| Term | What it means | Key question | Example problem |
|---|---|---|---|
| **GUI** | The graphical interface itself: visual elements and controls | "Does the element look and work correctly?" | The "Save" button overlaps the text field |
| **UI** (*User Interface*) | The whole way of interacting (graphical, voice, command line) | "Can the user communicate with the system?" | The voice command does not recognise diacritics |
| **UX** (*User Experience*) | The overall experience: ease, pleasure, efficiency, emotion | "Does the user feel good using the product?" | The leave form asks for 14 fields for one day off |

GUI testing deals primarily with the first row of the table, but a good tester also notices UX problems. These are not necessarily reported as **defects** (often they do not violate any requirement), but as **observations or improvement suggestions**, depending on the team's process.

### 1.3 What we check, concretely, in GUI testing

![Fig. 1 — The six families of GUI checks](/images/sessions/masterclass-qa-manual/qa_s7_en/fig01_gui_checks.png)
<span class="image-caption">**Fig. 1** — The six families of GUI checks:</span>

- **Layout and alignment**: elements sit on the correct grid, spacing is consistent, nothing overlaps and nothing "sticks out" of its container.
- **Content and text**: spelling, diacritics, translations, truncation ("Sav…"), forgotten placeholder texts ("Lorem ipsum"), date and currency formatting.
- **Visual style**: colours, fonts, sizes, icons and images that match the style guide and the mock-up.
- **UI behaviour**: control states (normal, hover, focus, pressed, disabled), validation messages, modal windows, notifications.
- **Responsiveness and compatibility**: correct display on desktop, tablet and phone, in Chrome, Firefox, Edge and Safari.
- **Accessibility**: sufficient contrast, alternative text for images, keyboard navigation, labels for fields.

Each of these families gets its own chapter or section in today's session. You can also use them as the structure of a checklist that you go through at every release.

### 1.4 Where GUI testing sits in the testing pyramid

In Session 2 we discussed the testing pyramid: many unit tests at the base, fewer integration/API tests in the middle and relatively few tests through the interface at the top. GUI tests are at the top of the pyramid for three reasons:

1. **They are the slowest**: you have to start the application, load pages and wait for animations.
2. **They are the most fragile**: a design change (a button moved by 20 pixels) can "break" dozens of automated tests.
3. **They are the most expensive to maintain**, especially when automated.

This does not make them less important. It means they must be **chosen carefully**: we check through the GUI what cannot be checked any other way (appearance, critical user journeys, accessibility), and we check business logic, whenever possible, lower in the pyramid, at API level (Sessions 8–10) or database level (Sessions 11–14).

::: tip 💡 QualiAdept Analogy: "The shop window and the warehouse"
Imagine a clothes shop. The warehouse (the backend) holds thousands of products, perfectly sorted, with correct stock levels and impeccably calculated prices. But customers never enter the warehouse. They only see the **shop window** and the **shelf**. If the mannequin in the window has a torn sleeve, if the price tag is stuck over the size label, or if the light is so dim you cannot tell blue from black, the customer leaves, even though the warehouse is perfect.

The GUI tester is the person who checks the shop window every morning before opening: lines up the mannequins, checks the labels, switches on the lights and makes sure a customer in a wheelchair can get through the door.
:::

---

![Photo 1 — The first mouse in history (1964), a wooden prototype invented by Douglas Engelbart](/images/sessions/masterclass-qa-manual/photos/qa_s7_mouse.jpg)
<span class="image-caption">**Photo 1** — The first mouse in history (1964), a wooden prototype invented by Douglas Engelbart. It was shown to the public in 1968 together with windows and hyperlinks, paving the way for today's graphical interfaces. Source: Kazuhisa OTSUBO, Wikimedia Commons, licence CC BY 2.0.</span>

### 1.5 Manual vs. automated GUI testing

In this course we focus on **manual** testing, but it is good to know the whole landscape:

| Approach | What it does well | Limits | Typical tools |
|---|---|---|---|
| **Exploratory manual testing** | Discovers unexpected problems, judges aesthetics and UX | Slow, hard to repeat identically | The tester's eye, DevTools, checklist |
| **Checklist-based manual testing** | Systematic coverage at every release | Boring, risk of "blindness" | Excel, TestRail, Zephyr Scale |
| **Functional UI automation** | Repetitive flows, fast regression | Fragile when the design changes | Playwright, Selenium, Cypress |
| **Automated visual testing (*visual regression*)** | Compares screenshots pixel by pixel | Many false alarms with dynamic content | Playwright screenshots, Percy, Applitools |
| **Automated accessibility audit** | Quickly finds obvious problems | Detects only part of the problems | Lighthouse, axe DevTools, WAVE |

Whatever the tools, **the human eye remains irreplaceable** for questions such as "does it look odd?", "is it clear?" or "would I trust this page with my card details?".

::: warning 🕵️ The Tester's Eye: the first 60 seconds on a new page
When you receive a new page to test (for example the **PIM → Add Employee** screen in OrangeHRM), do not start with the formal test cases straight away. Give yourself 60 seconds of a "detective's look":

- Shrink and enlarge the browser window. Do the elements rearrange naturally, or do they overlap?
- Press **Tab** a few times. Can you see where the focus is? Does the order make sense (top to bottom, left to right)?
- Look for words in another language, truncated texts and diacritics replaced by question marks ("Pre?edinte").
- Leave a mandatory field empty and press "Save". Does the error message appear next to the wrong field, or somewhere at the top without context?
- Compare the primary buttons on this page with those on other pages. Do they have the same colour, the same shape, the same text ("Save" vs. "Submit" vs. "OK")?

In these 60 seconds you will often find more visual problems than in the first hour of scripted testing.
:::

---

::: info 🧪 Reflection Exercise
Open three applications you use every day (for example your banking app, an online shop and a news site). For each one, note one thing in the interface that inspires trust and one thing that bothers you. Then try to place each observation in one of the six families in Fig. 1. You will notice that most of your "feelings" about an application have a concrete visual cause that a tester can describe and report.
:::

---

## Chapter 2: Anatomy of a Web Page – HTML, CSS, JavaScript and the DOM 🧱

::: info 🧠 Perspective
In the IT Masterclass we saw how a browser receives files from a server and turns them into pixels on the screen. Now we look at the same process through a tester's eyes: to understand *why* a button is misaligned or a text is cut off, you need to know what the page is built from. You do not need to become a front-end developer, but you do need to be able to "read" the structure of a page, just as a building inspector does not pour concrete but knows how to read the plans.
:::

### 2.1 The three languages of a web page

Every modern web page is essentially built from three layers that work together:

![Fig. 2 — The three layers of a web page](/images/sessions/masterclass-qa-manual/qa_s7_en/fig02_layers.png)
<span class="image-caption">**Fig. 2** — The three layers of a web page:</span>

- **HTML (*HyperText Markup Language*) – the structure**: says *what* exists on the page: a heading, a paragraph, a form, a button, an image. It is the skeleton.
- **CSS (*Cascading Style Sheets*) – the presentation**: says *how* the elements look: colour, font, size, position, spacing, animations. It is the skin and the clothes.
- **JavaScript – the behaviour**: says *what happens* when the user interacts: validations, windows that pop up, data loaded without reloading the page. It is the muscles and the nervous system.

For a tester, this separation is extremely useful for **diagnosis**. Missing text is usually an HTML or data problem. Text that exists but is invisible (white on white) is a CSS problem. A button that looks fine but does nothing when clicked is usually a JavaScript or API problem.

![Photo 2 — Håkon Wium Lie, the Norwegian computer scientist who proposed the CSS language in 1994 while working at CERN alongside Tim Berners-Lee](/images/sessions/masterclass-qa-manual/photos/qa_s7_hakon.jpg)
<span class="image-caption">**Photo 2** — Håkon Wium Lie, the Norwegian computer scientist who proposed the CSS language in 1994 while working at CERN alongside Tim Berners-Lee. Separating structure (HTML) from presentation (CSS) is one of the most useful ideas for diagnosing visual defects. Source: Martin Bekkelund / Friprog, Wikimedia Commons, licence CC BY-SA 2.0.</span>

### 2.2 HTML for testers

HTML uses **tags** written between angle brackets. Most come in pairs, with an opening and a closing tag. Here is a simplified fragment of a login form, similar to the one in OrangeHRM:

```html
<form id="login-form" class="login">
  <h1 class="title">Login</h1>
  <label for="username">Username</label>
  <input id="username" name="username" type="text" placeholder="Username" required>
  <label for="password">Password</label>
  <input id="password" name="password" type="password" placeholder="Password" required>
  <button type="submit" class="btn btn-primary">Login</button>
  <a href="/auth/requestPasswordResetCode">Forgot your password?</a>
</form>
```

A few notions you will use every day:

- **Element**: a tag together with its content, for example `<button>Login</button>`.
- **Attribute**: a property of the element, written in the opening tag: `id`, `class`, `type`, `placeholder`, `href`, `alt`, `disabled`.
- **`id`**: an identifier that should be **unique** on the page. If you find two elements with the same `id`, you have already found a defect (and a future problem for automation).
- **`class`**: a style label that many elements can share. Primary buttons often have the class `btn-primary`.
- **Semantic elements**: `header`, `nav`, `main`, `footer`, `button`, `label`. They tell the browser *and screen readers* what role each part of the page plays.

::: warning 🕵️ The Tester's Eye: signs of "unhealthy" HTML
You do not need to write HTML, but some warning signs are easy to spot in the inspector:

- A "button" that is really a `<div>` with a click handler. It looks like a button, but it cannot be reached with the keyboard and is not announced by the screen reader.
- `<input>` fields without an associated `<label>`. When you click the text, the focus does not go to the field, and blind users do not know what to type.
- `<img>` images without an `alt` attribute.
- The same `id` used several times (for example `id="save"` on three buttons).
- Texts written directly in the code although the application is translated (for example "Save" left in English in the Romanian version).
:::

---

![Photo 3 — The NeXT computer on which Tim Berners-Lee wrote the first web browser (WorldWideWeb, 1990) at CERN and which also ran the first web server](/images/sessions/masterclass-qa-manual/photos/qa_s7_nextweb.jpg)
<span class="image-caption">**Photo 3** — The NeXT computer on which Tim Berners-Lee wrote the first web browser (WorldWideWeb, 1990) at CERN and which also ran the first web server. The first web page had only text and links, with no CSS and no JavaScript. Source: Coolcaesar, Wikimedia Commons, licence CC BY-SA 3.0.</span>

### 2.3 CSS: the cascade, selectors and specificity

CSS applies styles to HTML elements through **rules**. A rule has a **selector** (who gets the style) and a block of **declarations** (which style is applied):

```css
.btn-primary {
  background-color: #FF7B1D;   /* OrangeHRM orange */
  color: #FFFFFF;
  font-size: 14px;
  padding: 8px 24px;
  border-radius: 20px;
}
```

The word "*cascading*" is essential: several rules may try to style the same element, and the browser decides which one wins based on three criteria, in this order:

1. **Importance and origin**: rules marked `!important` and user styles may take precedence.
2. **Selector specificity**: an `id` selector (`#save`) beats a class selector (`.btn`), which beats an element selector (`button`).
3. **Order in the file**: when everything else is equal, the rule written later wins.

![Fig. 3 — The CSS cascade: who wins when two rules disagree](/images/sessions/masterclass-qa-manual/qa_s7_en/fig03_cascade.png)
<span class="image-caption">**Fig. 3** — The CSS cascade: who wins when two rules disagree:</span>

- **Left**: three rules try to colour the same button.
- **Centre**: the browser computes the specificity of each selector.
- **Right**: the rule with the highest specificity wins; the others appear **struck through** in the *Styles* panel of DevTools.
- **For the tester**: when a colour "does not apply", the Styles panel shows you exactly which rule overrode it. This is very valuable information for a bug report.

### 2.4 The Box Model – the key to spacing problems

For the browser, **every element is a rectangular box**, even a circle or a piece of text. Each box has four concentric layers:

![Fig. 4 — The CSS Box Model](/images/sessions/masterclass-qa-manual/qa_s7_en/fig04_box_model.png)
<span class="image-caption">**Fig. 4** — The CSS Box Model:</span>

- **Content**: the area holding the text or image, with its own width and height.
- **Padding**: the inner space between the content and the border. This is where the "air" inside a button comes from.
- **Border**: the frame, with a thickness, a style and a colour.
- **Margin**: the outer space that keeps the element away from its neighbours.
- **In DevTools**: the *Computed* tab draws exactly this diagram, with pixel values for the selected element.

When a designer tells you that "there must be 8 pixels between the label and the field, not 16", the answer is almost always in `margin` or `padding`. With the box model open in DevTools you can say exactly what value the element has and what value it should have. A bug report like "the gap looks too big" becomes a precise one: "the label's `margin-bottom` is 16px; the Figma mock-up requires 8px".

::: tip 💡 QualiAdept Analogy: "The framed painting"
Think of a painting hanging in a gallery. The **painted canvas** is the content. The white **mount** around it is the padding. The wooden **frame** is the border. The **distance** between the painting and the next one on the wall is the margin. If the paintings look crowded, you do not cut the canvas, you reduce the distance on the wall. If the picture looks suffocated by the frame, you enlarge the mount. This is how a front-end developer thinks, and a tester who speaks the same language gets much faster fixes.
:::

---

### 2.5 The DOM – the page seen as a living tree

When the browser reads the HTML, it does not keep it as text. It turns it into a structure of objects in memory called the **DOM** (*Document Object Model*). The DOM is a **tree**: each element is a node, and nodes have parents, children and siblings.

![Fig. 5 — DOM tree of the login form](/images/sessions/masterclass-qa-manual/qa_s7_en/fig05_dom_tree.png)
<span class="image-caption">**Fig. 5** — DOM tree of the login form:</span>

- **The root** is the document (`html`), with its two big branches, `head` and `body`.
- **The form** is the parent node of the labels, fields and button.
- **The leaves** are the text nodes ("Login", "Username").
- **JavaScript** can add, delete or modify nodes **without reloading the page**. That is why the initial source code (*View Page Source*) may differ from what you see in the *Elements* tab of DevTools, which shows the current DOM.

The distinction between **source code** and **current DOM** is very important for a tester. If an error message appears after you press a button, you will not find it in *View Page Source*, because JavaScript added it to the DOM. You will find it in the *Elements* tab, which always shows the page as it is right now.

![Photo 4 — Brendan Eich, creator of the JavaScript language (1995)](/images/sessions/masterclass-qa-manual/photos/qa_s7_eich.jpg)
<span class="image-caption">**Photo 4** — Brendan Eich, creator of the JavaScript language (1995). The first version of the language was written in about ten days, for the Netscape Navigator browser. Today JavaScript changes the DOM of almost every web page you test. Source: Martin Kliehm, Wikimedia Commons, licence CC BY-SA 2.0.</span>

### 2.6 From code to pixels: how the browser draws the page

To understand why some defects appear only sometimes (for example a text that "jumps" while loading), it is worth knowing the browser's steps briefly:

1. **HTML parsing → DOM**: the browser builds the element tree.
2. **CSS parsing → CSSOM**: it also builds the style tree.
3. **Render tree**: it combines the two and keeps only visible elements (those with `display: none` disappear here).
4. **Layout (reflow)**: it computes the position and size of every box.
5. **Paint and compositing**: it draws the pixels, layer by layer.

When JavaScript changes the DOM, or when a font or an image without declared dimensions loads late, the browser redoes the layout and elements can move in front of the user's eyes. This is called a **Layout Shift**. If you want to press "Cancel" and, in a split second, the button moves and you press "Confirm payment", you have met a real and dangerous GUI defect. Google measures this phenomenon with the **CLS** (*Cumulative Layout Shift*) metric, also reported by Lighthouse.

![Photo 5 — The Xerox Alto (1973), on display at the Computer History Museum in California: one of the first computers with a graphical interface, windows and a mouse](/images/sessions/masterclass-qa-manual/photos/qa_s7_alto.jpg)
<span class="image-caption">**Photo 5** — The Xerox Alto (1973), on display at the Computer History Museum in California: one of the first computers with a graphical interface, windows and a mouse. Its ideas later inspired the Apple Macintosh and Microsoft Windows. Source: Don DeBold, Wikimedia Commons, licence CC BY 2.0.</span>

::: info 🧪 Reflection Exercise
Open the OrangeHRM login page (`https://opensource-demo.orangehrmlive.com`). Right-click the **Login** button and choose **Inspect**. Answer these questions: what HTML element is the button? What classes does it have? What background colour does the CSS apply to it, and which rule does it come from? What padding values do you see in the box model diagram in the *Computed* tab? Write down your answers. In Chapter 4 you will use them to write your first bug report "with evidence from the DOM".
:::

---


<InteractiveChallenge id="qa-s7-1" />

## Chapter 3: Visual Checks – Alignment, Typography, Colours and Responsiveness 🎨

::: info 🧠 Perspective
Now that we know what a page is built from, we can test its appearance systematically. In Session 5 we learned to split input data into equivalence classes and to test at the boundaries. Surprisingly, the same ideas work here too: screen width has "classes" (phone, tablet, desktop) and "boundaries" (the breakpoints), and text length also has boundary values at which the interface can "break".
:::

### 3.1 The grid, alignment and visual rhythm

Designers almost always work on a **grid**: invisible columns, standardised spacing (for example multiples of 4 or 8 pixels) and fixed margins. When the implementation respects the grid, the page feels "tidy", even if users do not know why. When it does not, the page feels "odd", even if users cannot say what exactly bothers them.

![Fig. 6 — The 8-pixel grid and the most common alignment defects](/images/sessions/masterclass-qa-manual/qa_s7_en/fig06_grid_alignment.png)
<span class="image-caption">**Fig. 6** — The 8-pixel grid and the most common alignment defects:</span>

- **Left – correct**: labels and fields start on the same vertical line, and the vertical gaps between rows are equal (16px).
- **Right – typical defects**: a field shifted by a few pixels, unequal gaps between rows, a button that does not line up with the edge of the fields, and a text that overflows its container.
- **Golden rule**: always compare the implementation with the **official mock-up** (Figma, Adobe XD). "I find it ugly" is not a defect. "It differs from the mock-up by 12px" is.

Concrete alignment and spacing checks:

- Labels and fields are aligned consistently (all on the left or all above the field).
- Vertical gaps between sections are equal and follow the scale in the style guide.
- Buttons in a group have the same height and sit on the same baseline.
- Table columns are aligned correctly: text on the left, numbers on the right, so they can be compared easily.
- Icons are vertically centred with the text next to them.
- Nothing overflows its container, and no horizontal scroll bar appears on desktop.

> 💡 **Did you know?** DevTools can display a page's CSS grid: in the *Elements* tab, next to elements that use `display: grid` or `display: flex`, a small **grid** or **flex** badge appears. Clicking it overlays the grid lines on the page. It is the fastest way to see whether an element is "out of line".

### 3.2 Typography: fonts, sizes, diacritics and long texts

Typography is more than choosing a font. For a tester, typographic checks include:

- **Font family**: is it the one in the style guide? When the web font fails to load, the browser uses a fallback font, usually Arial or Times New Roman. The difference is visible immediately.
- **Hierarchy**: page titles, subtitles and body text have clearly different and consistent sizes and weights across pages.
- **Special characters**: in Romanian, for example, "ș" and "ț" must be written with a comma below, not "ş" and "ţ" with a cedilla, and never as question marks or little squares (□). Squares appear when the font does not contain the character.
- **Text length**: the interface must cope with real texts, not just those in the mock-up.

::: warning 🕵️ The Tester's Eye: boundary testing for texts
Apply the ideas of **Boundary Value Analysis** from Session 5 to texts:

- Enter a very long employee name in OrangeHRM (for example "Maria-Magdalena Constantinescu-Dumitrescu-Popovici"). What happens in the employee list, in the profile header and in the user menu? Is the text cut elegantly with "…", or does it overflow its frame?
- Enter a one-letter name ("A"). Does the profile card look odd?
- Use special characters and diacritics: "Ștefănescu Țuțu", "O'Brien", "Zoë". Are they displayed correctly everywhere, including in the generated PDFs and e-mails?
- Switch the interface language to German, if the application allows it. German texts are, on average, noticeably longer than English ones, and buttons that looked perfect in English can "break" onto two lines.

A very useful trick: in DevTools you can edit the text of any element directly (double-click the text in the *Elements* tab). This lets you test a long text **without changing real data** in the application.
:::

---

### 3.3 Colours and contrast

Colours play three roles in an interface: **brand identity** (OrangeHRM orange), **meaning** (red for error, green for success, yellow for warning) and **readability**. Each role has its own checks:

| Role | What we check | Example defect |
|---|---|---|
| Brand | Exact colour codes (HEX/RGB) from the style guide | The primary button is `#FF7B1C` instead of `#FF7B1D` on one page |
| Meaning | Status colours are used consistently | A success message appears in red |
| Readability | Contrast between text and background | Light grey text on a white background, hard to read |

Contrast is measured mathematically, as a **contrast ratio** between the luminance of the text and the luminance of the background, from 1:1 (same colour) to 21:1 (black on white).

![Fig. 7 — The contrast ratio scale and WCAG thresholds](/images/sessions/masterclass-qa-manual/qa_s7_en/fig07_contrast.png)
<span class="image-caption">**Fig. 7** — The contrast ratio scale and WCAG thresholds:</span>

- **Below 3:1**: insufficient for any kind of text.
- **3:1**: the AA minimum for **large text** (roughly 24px regular or 18.66px bold) and for graphical components such as field borders or icons.
- **4.5:1**: the AA minimum for **normal text**. This is the threshold you will check most often.
- **7:1**: the AAA level, recommended for normal text.
- **In DevTools**: when you click the colour swatch in the Styles panel, the colour picker shows the contrast ratio directly and ticks the AA and AAA thresholds.

> 💡 **Did you know?** Roughly 1 in 12 men and about 1 in 200 women have some form of colour vision deficiency (colour blindness), most often on the red–green axis. That is why a basic rule of accessible design says that **colour must not be the only way of conveying information**. An invalid field should be marked in red, but also with an icon and a text message.

![Photo 6 — Plate no](/images/sessions/masterclass-qa-manual/photos/qa_s7_ishihara.jpg)
<span class="image-caption">**Photo 6** — Plate no. 9 of the Ishihara test (1917), used to detect colour vision deficiencies. People with typical colour vision read the number 74, while many people with red–green colour blindness read 21 or see no number at all. Source: Shinobu Ishihara, Wikimedia Commons, public domain.</span>

### 3.4 Images and icons

Image checks are often neglected, although the defects are visible immediately:

- **Missing images**: the "broken image" icon or an empty space. In the *Network* tab of DevTools you will see the request for the image with status **404**.
- **Distorted images**: proportions are not preserved (an employee's profile photo appears "squashed").
- **Resolution**: blurry images on high-density screens (Retina, 4K), where the @2x variants are missing.
- **Weight**: an 8 MB photo on the home page slows down loading, especially on a phone.
- **Alternative text**: the `alt` attribute exists and describes the image.
- **Icon consistency**: the same icon set everywhere, with the same line weight and size.

![Photo 7 — Macro photo of an LCD screen: every pixel is made of three sub-pixels, red, green and blue](/images/sessions/masterclass-qa-manual/photos/qa_s7_lcd.jpg)
<span class="image-caption">**Photo 7** — Macro photo of an LCD screen: every pixel is made of three sub-pixels, red, green and blue. Every colour you check in an interface, including text contrast, is a combination of these three intensities. Source: Politelyinsulting, Wikimedia Commons, licence CC BY-SA 3.0.</span>

### 3.5 Responsive design: breakpoints and screen classes

A modern web application must work on very different screens, from a 360px-wide phone to a 3440px ultrawide monitor. The technique by which a page adapts is called **responsive design** and relies on **media queries** in CSS: rules that apply only above or below a certain width, called a **breakpoint**.

![Fig. 8 — Typical breakpoints and boundary testing](/images/sessions/masterclass-qa-manual/qa_s7_en/fig08_breakpoints.png)
<span class="image-caption">**Fig. 8** — Typical breakpoints and boundary testing:</span>

- **Equivalence classes**: phone (below 768px), tablet (768–1023px), desktop (1024px and above). The exact values differ from project to project and must be taken from the specification.
- **Boundary values**: for each breakpoint we test the exact width, one pixel less and one pixel more (767, 768, 769).
- **What changes at a breakpoint**: the menu becomes a "hamburger", columns stack on top of each other, tables become scrollable or turn into cards.
- **Orientation**: the same tablet in portrait and in landscape is two different screen classes.

In DevTools, the **Device Toolbar** (Ctrl+Shift+M on Windows, Cmd+Shift+M on macOS) lets you simulate any width and predefined devices. The simulation is very good for layout, but it **does not fully replace** testing on a real phone. Fonts, virtual keyboard behaviour, gestures and performance can differ.

::: tip 💡 QualiAdept Analogy: "Folding furniture"
A small flat uses multi-functional furniture: the sofa becomes a bed, the table folds against the wall, the wardrobe has sliding doors. Responsive design does the same with the interface. The tester is the person who checks every transformation: that the bed opens fully, that no table leg gets stuck and that the wardrobe still closes in "bed" mode. Checking the room only in its daytime configuration is not enough.
:::

---

### 3.6 Cross-browser compatibility

Although modern browsers follow standards much better than 15 years ago, there are still differences in how they display forms, fonts, native controls (date pickers, drop-down lists) and recent CSS features. A few practical rules:

- Agree with the team on a **compatibility matrix** in the Test Plan (Session 2), based on the product's real usage statistics.
- Test fully in the main browser and do a visual **smoke test** in the others.
- Pay special attention to **Safari on iOS**: on the iPhone, all browsers use the WebKit engine, so a Safari defect affects practically every iPhone user.
- Always record the **browser, version, operating system and resolution** in the bug report.

| Browser | Rendering engine | Notes for the tester |
|---|---|---|
| Google Chrome | Blink | Largest market share; reference DevTools |
| Microsoft Edge | Blink | Similar to Chrome; differences in corporate policies |
| Mozilla Firefox | Gecko | Differences in forms, fonts and some CSS features |
| Apple Safari | WebKit | Frequent differences in dates, inputs and positioning |

::: info 🧪 Reflection Exercise
Pick the **Dashboard** page in OrangeHRM and check it at 1440px, 1024px, 768px and 375px wide, using the Device Toolbar. For each width, note what changes (the menu, the widgets, the charts) and whether anything unexpected appears: overlapping texts, horizontal scroll bars, buttons you cannot press. Finally, write up one observation as a bug report, with the exact width at which the problem appears.
:::

---

## Chapter 4: Inspect Element and DevTools – the Tester's Laboratory 🔬

::: info 🧠 Perspective
A detective without a magnifying glass is just a curious person. The browser's developer tools (DevTools) are the web tester's magnifying glass, fingerprint kit and analysis lab. They come free with every modern browser and turn a vague observation ("the page looks odd") into precise evidence ("the `#employee-name` element has `overflow: hidden` and a fixed width of 120px"). This is also where we make our first contact with the *Network* tab, which we will use heavily in the API sessions.
:::

### 4.1 How to open DevTools

| Action | Windows / Linux | macOS |
|---|---|---|
| Open or close DevTools | F12 or Ctrl+Shift+I | Cmd+Option+I |
| Inspect mode (select an element on the page) | Ctrl+Shift+C | Cmd+Shift+C |
| Open Console directly | Ctrl+Shift+J | Cmd+Option+J |
| Device Toolbar (responsive) | Ctrl+Shift+M | Cmd+Shift+M |
| DevTools command palette | Ctrl+Shift+P | Cmd+Shift+P |

The simplest route is still **right-click on the element → Inspect**. DevTools opens with the element already selected in the DOM tree.

![Fig. 9 — DevTools map for the GUI tester](/images/sessions/masterclass-qa-manual/qa_s7_en/fig09_devtools_map.png)
<span class="image-caption">**Fig. 9** — DevTools map for the GUI tester:</span>

- **Elements**: the current DOM tree. Here you see and edit the HTML and attributes in real time.
- **Styles and Computed**: the CSS rules applied to the selected element, the overridden (struck-through) rules and the final computed values, including the box model.
- **Console**: JavaScript error messages and the place where you can run small verification commands.
- **Network**: every request the page makes (HTML, CSS, images, API calls), with status code, duration and size.
- **Lighthouse**: an automated audit of performance, accessibility, best practices and SEO.
- **Application**: cookies and locally stored data (we will use it more in the API sessions).

### 4.2 The Elements tab: reading and changing the DOM

In the Elements tab you can do the following, without affecting the server or other users:

- **Change the text** of an element (double-click the text), to test long texts.
- **Add or remove a class** (`.cls` in the Styles panel), to see how the element would look in another state.
- **Force the states** `:hover`, `:focus`, `:active`, `:visited` (the `:hov` button in the Styles panel). This lets you check how a focused button looks without fighting the mouse.
- **Hide an element** (press H on the selected node), to see what lies underneath.
- **Delete a node** (Delete key). This is useful, for example, to temporarily remove a cookie banner that covers exactly the area you need to test.

> 💡 **Did you know?** All changes made in DevTools are **local and temporary**. They disappear when you reload the page. That makes DevTools a safe place for experiments. It is also why you cannot "fix" a defect from DevTools: you can only demonstrate it. As a bonus, a screenshot showing "this is how it should look" (after a change in DevTools) helps the developer enormously.

### 4.3 The Styles panel: where every pixel comes from

When you select an element, the Styles panel shows **every CSS rule** that applies to it, in order of priority, together with the file and line each rule comes from (for example `app.css:1534`). Overridden rules appear struck through. A property with a yellow warning sign is invalid or has no effect in that context.

A typical example: the mock-up requires the "Add Employee" title to be 18px, but in the application it is 16px. In Styles you see that `.oxd-text--h6 { font-size: 18px }` is struck through, and that a more specific rule, `.orangehrm-main-title { font-size: 16px }`, won. Your bug report becomes immediately useful: the developer knows exactly which rule to change.

### 4.4 Console: hidden errors and quick checks

Many GUI defects have a JavaScript cause that is invisible to the user. Open the Console at the start of every testing session and watch for red messages (*errors*) and yellow ones (*warnings*). An error such as `Uncaught TypeError: Cannot read properties of undefined` that appears when you press a button is excellent evidence for a bug report.

The Console also lets you run quick checks with simple DOM queries. You do not need to be a programmer to use a few recipes:

```javascript
// How many images have no alternative text?
document.querySelectorAll('img:not([alt])').length

// Are there duplicate ids on the page?
[...document.querySelectorAll('[id]')]
  .map(e => e.id)
  .filter((id, i, all) => all.indexOf(id) !== i)

// Which form fields have no associated label?
[...document.querySelectorAll('input:not([type=hidden])')]
  .filter(i => !i.labels || i.labels.length === 0)
  .map(i => i.name || i.id)

// Which font does the page title actually use?
getComputedStyle(document.querySelector('h6')).fontFamily
```

::: warning 🕵️ The Tester's Eye: Network for "visual" defects that are not visual
Sometimes a defect that looks like an interface problem actually comes from the backend. Example: in OrangeHRM, the employee list shows "No Records Found", although you know there are employees. Before reporting a GUI defect, open the **Network** tab, reload the list and look for the request to the API (usually a URL containing `/api/`). If the request returns **500 Internal Server Error**, the problem is on the server, not in the interface. If it returns **200 OK** with a list of employees but the interface shows "No Records Found", the problem is in the front end. The difference tells you where to send the defect. It is a first introduction to the world of APIs, which we explore in Session 8.
:::

---

### 4.5 Lighthouse: an automated audit in 60 seconds

Lighthouse is built into Chrome DevTools and generates a report with scores from 0 to 100 in four categories: **Performance**, **Accessibility**, **Best Practices** and **SEO**. For the GUI tester, the most useful sections are:

- **Accessibility**: missing alternative texts, insufficient contrast, unlabelled fields, wrong heading order.
- **Performance**: metrics such as LCP (how long until the main element is displayed) and CLS (how much the page "jumps" while loading).
- **Best Practices**: errors in the Console, images displayed at the wrong resolution, libraries with known vulnerabilities.

Treat the Lighthouse score as a **thermometer**, not as a complete diagnosis. An accessibility score of 100 does not guarantee that the page is accessible. It only means the automated checks found no problems. Automated checks cover only some of the criteria. The rest require human judgement.

### 4.6 From observation to a bug report with evidence

![Fig. 10 — Investigation flow for a visual defect](/images/sessions/masterclass-qa-manual/qa_s7_en/fig10_investigation_flow.png)
<span class="image-caption">**Fig. 10** — Investigation flow for a visual defect:</span>

- **1. Observe**: compare what you see with the mock-up or the requirement.
- **2. Reproduce**: note the screen width, the browser and the data used. Check whether the problem appears consistently.
- **3. Inspect**: identify the element in the DOM and the responsible CSS rule.
- **4. Check Console and Network**: is there a JavaScript error or a failed request?
- **5. Document**: annotated screenshot, actual vs. expected value, the element's selector.
- **6. Report**: in Jira, with the correct severity and priority (Session 4).

A high-quality GUI bug report, written in Jira:

| Field | Content |
|---|---|
| **Title** | [PIM][Add Employee] The "Save" button overlaps the "Employee Id" field at a width of 768px |
| **Environment** | Chrome 131, Windows 11, resolution 768×1024 (Device Toolbar – iPad Mini), build 5.7.0-rc2 |
| **Steps to reproduce** | 1. Log in as Admin. 2. PIM → Add Employee. 3. Set the window width to 768px. |
| **Actual result** | The "Save" button covers the right half of the "Employee Id" field; the field cannot be selected with the mouse |
| **Expected result** | According to the mock-up (Figma, "Add Employee – Tablet" screen), the buttons sit below the form, with a 24px gap |
| **Evidence** | Annotated screenshot; the element `button.oxd-button--secondary` has `position: absolute; right: 0`. At 767px and 769px the defect does not appear. |
| **Severity / Priority** | Major / Medium (the add-employee flow is blocked on tablet, but the desktop alternative exists) |

Notice how the **boundary values** (767px and 769px) in the "Evidence" field show the developer that the defect is tied exactly to the 768px breakpoint. This is Boundary Value Analysis applied in practice.

::: info 🧪 Reflection Exercise
Using the recipes from 4.4, run the queries for images without `alt` and for unlabelled fields in the Console on the OrangeHRM login page. Then run a Lighthouse audit for the Accessibility category only. Compare the results: did the two methods find the same problems? What did only one of them find? Turn the result into a complete bug report, with all the fields in the table above.
:::

---

## Chapter 5: Accessibility – Interfaces for Everyone ♿

::: info 🧠 Perspective
In Session 1 we said that testing means representing the user's voice. Accessibility forces us to ask: *which* user? Besides the ideal user with perfect eyesight, a mouse and a large screen, there are blind people who use screen readers, people with colour blindness, users who navigate only with the keyboard because of a motor disability, older people with poor eyesight and people using their phone with one hand in bright sunlight. An accessible interface is almost always a better interface for everyone.
:::

### 5.1 Why accessibility is no longer optional

Digital accessibility (often abbreviated **a11y**, because there are 11 letters between "a" and "y") has become, in addition to a moral obligation, a legal one in more and more countries:

- In the European Union, the **European Accessibility Act** (Directive (EU) 2019/882) applies from **28 June 2025** to many digital products and services: e-commerce, banking services, transport, e-books and others. Member States, including Romania, have transposed it into national law.
- Public-sector bodies in the EU have had similar obligations since 2018–2021, through the Web Accessibility Directive (Directive (EU) 2016/2102).
- The technical reference standard used by these regulations is **WCAG** (*Web Content Accessibility Guidelines*), published by the W3C. The current version is **WCAG 2.2** (October 2023).

> 💡 **Did you know?** According to World Health Organization estimates, about 1.3 billion people, roughly 1 in 6 people on the planet, live with a significant disability. For a digital product this means a huge segment of users, not an "edge case".

### 5.2 The four WCAG principles: POUR

![Fig. 11 — WCAG principles (POUR) and example checks](/images/sessions/masterclass-qa-manual/qa_s7_en/fig11_pour.png)
<span class="image-caption">**Fig. 11** — WCAG principles (POUR) and example checks:</span>

- **Perceivable**: information can be perceived through at least one sense: alternative text for images, captions for video, sufficient contrast.
- **Operable**: the interface can be used without a mouse: everything is reachable by keyboard, the focus is visible, there are no keyboard traps, and users have enough time.
- **Understandable**: texts are clear, the page language is declared, behaviour is predictable, and errors are explained and easy to fix.
- **Robust**: the code is correct and semantic enough to be interpreted by a variety of assistive technologies, such as screen readers and Braille displays.

Each principle contains **success criteria**, classified on three levels: **A** (the minimum), **AA** (the level usually required by law and contracts) and **AAA** (the highest level). As a tester, you will usually check conformance with **WCAG 2.2 level AA**.

### 5.3 The keyboard test – the simplest and most revealing test

Put the mouse aside and try to complete a full flow using only the keyboard:

| Key | What it should do |
|---|---|
| **Tab** | Moves focus to the next interactive element (link, button, field) |
| **Shift+Tab** | Moves focus back |
| **Enter** | Activates a link or a button |
| **Space** | Activates a button or ticks a checkbox |
| **Arrows** | Navigate in drop-down lists, radio buttons, menus and date pickers |
| **Escape** | Closes a modal window or an open menu |

Basic checks for the keyboard test:

- **Visible focus**: at any moment you can clearly see which element has focus (usually an outline). CSS such as `outline: none` with no alternative is an accessibility defect.
- **Logical order**: focus follows the visual order of the page.
- **No traps**: you can leave any component (for example a text editor or a date picker) using the keyboard.
- **Modal windows** receive focus when they open and return it to the element that opened them when they close.
- **A "Skip to content" link** exists on pages with long menus.

::: warning 🕵️ The Tester's Eye: the "Add Employee" form with the keyboard only
In OrangeHRM, open **PIM → Add Employee** and fill in a new employee **without a mouse**:

1. Does the focus reach the "First Name" field in a few Tab presses, or do you have to go through dozens of menu links?
2. Can you switch on the "Create Login Details" toggle with Space?
3. Can you upload the profile photo using only the keyboard?
4. After "Save", is the success message (*toast*) announced by the screen reader, or does it disappear without a blind user ever knowing it worked?

Every "no" is a reportable accessibility defect, with a reference to the WCAG criterion violated (for example **2.1.1 Keyboard** or **2.4.7 Focus Visible**).
:::

---

![Photo 8 — A disassembled mechanical keyboard switch](/images/sessions/masterclass-qa-manual/photos/qa_s7_keyswitch.jpg)
<span class="image-caption">**Photo 8** — A disassembled mechanical keyboard switch. For many users with motor or visual impairments, the keyboard is the only way to use an application. That is why the keyboard test is the first accessibility test. Source: Multicherry, Wikimedia Commons, licence CC BY-SA 4.0.</span>

### 5.4 Screen readers and the importance of semantics

Blind people use **screen readers**, programs that turn the interface into synthesised speech or Braille text. The best known are **NVDA** (free, Windows), **JAWS** (commercial, Windows), **VoiceOver** (built into macOS and iOS) and **TalkBack** (Android).

A screen reader does not "see" the page. It reads the **accessibility tree**, which the browser builds from the DOM. That is why the HTML semantics from Chapter 2 matter so much:

| Code | What the screen reader announces |
|---|---|
| `<button>Save</button>` | "Save, button" |
| `<div class="btn" onclick="save()">Save</div>` | "Save" (it does not know it is a button and cannot activate it easily) |
| `<img src="avatar.png" alt="Photo of Maria Popescu">` | "Photo of Maria Popescu, image" |
| `<img src="avatar.png">` | "avatar.png, image" or nothing |
| `<label for="email">E-mail</label><input id="email">` | "E-mail, edit field" |
| `<input placeholder="E-mail">` (no label) | Sometimes "edit field" with no name |

In Chrome DevTools, the **Elements** tab has an **Accessibility** pane that shows the accessible name, role and properties of the selected element, exactly as the screen reader "sees" them.

![Photo 9 — A refreshable Braille display placed below a computer keyboard](/images/sessions/masterclass-qa-manual/photos/qa_s7_braille.jpg)
<span class="image-caption">**Photo 9** — A refreshable Braille display placed below a computer keyboard. Its pins rise and fall mechanically to render, line by line, the text that the screen reader extracts from the page. Source: Mfaure, Wikimedia Commons, licence CC BY-SA 3.0.</span>

### 5.5 Minimum accessibility checklist for the manual tester

| WCAG criterion | What you check | How you check |
|---|---|---|
| 1.1.1 Non-text Content (A) | Informative images have a descriptive `alt`; decorative ones have `alt=""` | Console, Lighthouse, Accessibility pane |
| 1.3.1 Info and Relationships (A) | Headings use `h1`–`h6` in order; fields have labels | Elements, axe DevTools extension |
| 1.4.1 Use of Color (A) | Information is not conveyed by colour alone | Colour-blindness emulation in the Rendering tab |
| 1.4.3 Contrast (Minimum) (AA) | 4.5:1 for normal text, 3:1 for large text | Colour picker in Styles |
| 1.4.4 Resize Text (AA) | The page stays usable at 200% zoom | Ctrl + "+" in the browser |
| 2.1.1 Keyboard (A) | All functions are available from the keyboard | Keyboard test |
| 2.4.7 Focus Visible (AA) | The focus is visible | Keyboard test |
| 2.5.8 Target Size (Minimum) (AA, new in 2.2) | Click targets are at least 24×24 CSS pixels or have enough space between them | Computed / box model |
| 3.3.1 Error Identification (A) | Errors are identified and described in text | Submit invalid forms |
| 4.1.2 Name, Role, Value (A) | Components have an accessible name and role | Accessibility pane |

> 💡 **Did you know?** In Chrome DevTools, from the **Rendering** tab (opened with Ctrl+Shift+P → "Show Rendering"), you can simulate the vision of a person with protanopia, deuteranopia, tritanopia or achromatopsia, or with blurred vision. It is a quick way to check criterion 1.4.1: can the Dashboard charts still be understood without colours?

::: tip 💡 QualiAdept Analogy: "The ramp at the entrance"
Wheelchair ramps were built for people with disabilities. Yet they are used every day by parents with prams, couriers with parcels, tourists with suitcases and anyone with an injured knee. Digital accessibility works the same way. Captions help people who are hard of hearing, but also the person watching a video on the underground without headphones. Good contrast helps people with poor eyesight, but also the person reading their phone in the sun. When you test accessibility, you are building ramps.
:::

---


<InteractiveChallenge id="qa-s7-2" />

## Chapter 6: Practice – a GUI Audit of the OrangeHRM Application 🧪

::: info 🧠 Perspective
We now have enough tools: we know what to look for (Chapters 1 and 3), how the page is built (Chapter 2), how to investigate with DevTools (Chapter 4) and how to think inclusively (Chapter 5). Now we combine them in a structured testing session on the application we have been using since Session 2: **OrangeHRM Open Source**, the public demo version.
:::

### 6.1 Preparing the testing session

- **Application**: `https://opensource-demo.orangehrmlive.com` (the demo credentials are shown on the login page).
- **Browsers**: Chrome (main) and Firefox (secondary).
- **Widths**: 1440px, 1024px, 768px and 375px.
- **Tools**: DevTools, Lighthouse, optionally the axe DevTools extension.
- **Duration**: a 90-minute exploratory session (*time-box*), based on a test charter.

> 💡 **Did you know?** The OrangeHRM demo is public and used simultaneously by thousands of learners around the world. Data can change under your eyes and is reset periodically. Never enter real personal data, and do not treat a "missing" employee as a defect before checking whether someone else deleted it.

### 6.2 The test charter

| Element | Content |
|---|---|
| **Mission** | Explore the Login, Dashboard and PIM modules to discover layout, content, style, UI behaviour, responsive and accessibility defects |
| **Areas** | Login page, Dashboard, PIM → Employee List, PIM → Add Employee |
| **Resources** | Chrome DevTools, Lighthouse, GUI checklist (6.3) |
| **Duration** | 90 minutes |
| **Outputs** | Session notes, at least 5 documented observations, bug reports for confirmed defects |

### 6.3 The QualiAdept GUI checklist

![Fig. 12 — The QualiAdept GUI checklist by priority level](/images/sessions/masterclass-qa-manual/qa_s7_en/fig12_checklist.png)
<span class="image-caption">**Fig. 12** — The QualiAdept GUI checklist by priority level:</span>

- **Level 1 – Release blocker**: overlapping elements that prevent use, unreadable texts, inaccessible buttons, broken layout on a supported device.
- **Level 2 – Important**: alignment and spacing different from the mock-up, wrong brand colours, missing translations, invisible focus.
- **Level 3 – Cosmetic**: minor 1–2 pixel differences, inconsistent icons, imperfect animations.
- **Usage**: in short sessions, go through Level 1 on all pages first, then Level 2, and only then Level 3. This is the risk-based testing principle from Session 1.

The complete checklist, which you can copy into TestRail or Zephyr Scale:

| # | Category | Check | Level |
|---|---|---|---|
| 1 | Layout | No overlapping elements at the 4 widths | 1 |
| 2 | Layout | No horizontal scrolling on desktop and tablet | 1 |
| 3 | Layout | Labels and fields are aligned consistently | 2 |
| 4 | Content | No spelling mistakes and correct diacritics | 2 |
| 5 | Content | Long texts truncated elegantly with "…" and a tooltip | 2 |
| 6 | Content | Consistent date format (for example yyyy-mm-dd) | 2 |
| 7 | Style | Primary and secondary button colours follow the guide | 2 |
| 8 | Style | Heading hierarchy is consistent across pages | 3 |
| 9 | Behaviour | Hover, focus and disabled states are visible and distinct | 2 |
| 10 | Behaviour | Validation messages appear next to the wrong field, in clear text | 1 |
| 11 | Behaviour | Modal windows close with Escape and with "X" | 2 |
| 12 | Responsive | The menu is accessible on the phone (working hamburger) | 1 |
| 13 | Responsive | Tables remain usable at 375px | 2 |
| 14 | Accessibility | Contrast ≥ 4.5:1 for normal text | 2 |
| 15 | Accessibility | All functions available from the keyboard | 1 |
| 16 | Accessibility | Images have `alt`, fields have labels | 2 |
| 17 | Technical | No red errors in the Console during the flows | 2 |
| 18 | Technical | No resource with 404 in Network (images, fonts) | 2 |

### 6.4 Example GUI test cases

Besides the exploratory session, some checks deserve to be formalised as reusable **test cases**, written as in Session 2:

| ID | Title | Steps | Expected result |
|---|---|---|---|
| GUI-LOGIN-01 | Message for invalid credentials | 1. Enter "Admin" / "wrong_password". 2. Press "Login". | The message "Invalid credentials" appears above the form, with a warning icon and contrast ≥ 4.5:1; the fields stay aligned |
| GUI-LOGIN-02 | Empty mandatory fields | 1. Leave both fields empty. 2. Press "Login". | "Required" appears in red under each field; the field borders turn red; the layout shifts no more than the space of the message |
| GUI-LOGIN-03 | Focus order | 1. Load the page. 2. Press Tab repeatedly. | The order is Username → Password → Login → Forgot your password? → social links; the focus is always visible |
| GUI-PIM-01 | Very long name in the employee list | 1. Create an employee with a 50-character first name. 2. Search for it in Employee List. | The name is truncated with "…" in the cell and the table keeps its alignment; the full name appears on hover |
| GUI-PIM-02 | Employee list on a phone | 1. Set the width to 375px. 2. Open Employee List. | Rows are shown as cards, or the table scrolls horizontally inside its container; the whole page does not scroll horizontally |

::: warning 🕵️ The Tester's Eye: telling a defect from a preference
One of the most common sources of conflict between testers and designers is the difference between a **defect** and a **personal preference**. To stay credible, ask three questions before reporting:

1. **Is a source of truth violated?** The mock-up, the style guide, the Jira requirement, a WCAG criterion or consistency with the rest of the application. If yes, it is a defect.
2. **Would it affect a real user?** If the text cannot be read on a phone, yes. If the button seems "too rounded" to you, probably not.
3. **Can I prove it?** A screenshot, a value from DevTools, an exact width, a contrast ratio.

Observations that fail the first question can still be valuable. Report them as **improvement suggestions**, not as defects, and let the product team decide.
:::

---

::: info 🧪 Reflection Exercise
Run the 90-minute exploratory session described in 6.2, using the checklist in 6.3. At the end, fill in a short session report: which areas you covered, how many observations you made, how many became bug reports, what you did not manage to test and what risks you see for the release. Then compare your report with a colleague's. Did you find the same problems? The differences will show you how much each tester's perspective matters.
:::

---

## Bonus Chapter: When the Interface Proved Costly – Three True Stories 📜

::: info 🧠 Perspective
At the beginning of the session we said that an interface defect can destroy the user's trust. The stories below show that sometimes the consequences go much further: panic on a national scale, hundreds of millions of dollars sent by mistake and a lawsuit that reached the Supreme Court of the United States. In all three, the cause was not a sophisticated algorithm but an interface that had not been designed (and tested) for the human in front of it.
:::

### B.1 The false ballistic missile alert in Hawaii (13 January 2018)

On a Saturday morning, at 8:07, the phones of more than a million people in Hawaii displayed the message: *"Ballistic missile threat inbound to Hawaii. Seek immediate shelter. This is not a drill."* The panic was total: people hiding in storm drains, parents lowering their children into tunnels. The official cancellation message reached phones only after **38 minutes**.

Later investigations, including the report by the US Federal Communications Commission (FCC), uncovered several causes. The human factor was central: the employee stated that he believed the attack was real. But the interface of the alert system was severely criticised:

- The drill option and the real-alert option appeared in a **list of similar-looking links**, with technical labels that were hard to tell apart.
- The confirmation required was **the same** for a drill and for a real alert, so there was no extra "barrier" for the action with maximum impact.
- **There was no predefined cancellation message**, and creating one took dozens of minutes.

**The lesson for the tester**: always check whether irreversible or high-impact actions are **clearly differentiated visually** (colour, position, text) from trivial ones, whether they have a confirmation **proportionate to the risk** and whether there is a quick way to "undo" or correct them. These are GUI and UX checks, not just logic checks.

### B.2 Citibank and the "900-million-dollar mistake" (11 August 2020)

Citibank, acting as administrative agent for a loan to the cosmetics company Revlon, was supposed to pay the lenders about **7.8 million dollars** in interest. Instead, it transferred almost **900 million dollars**, practically the entire value of the loan, out of its own money.

The operation was entered in the Flexcube banking application. To "hold back" the principal internally, the interface required ticking several fields with no obvious connection between them. The operator ticked only one. The transaction went through **three levels of human approval** (*six-eye principle*). All three saw the screen and believed the settings were correct, because the interface did not show clearly what would happen to the money.

Some lenders refused to return the money and the case went to court. In February 2021 a federal judge in New York initially ruled that they could keep it. In 2022 the Court of Appeals overturned the decision, but the story remains a classic example of an **interface that misleads even expert users**.

**The lesson for the tester**: when an interface requires "magic combinations" of fields to obtain a result, that is a warning sign. Check whether the confirmation screen shows the **concrete consequences** of the action (for example "894,000,000 USD will be transferred to 315 recipients"), not just the technical values entered.

### B.3 Robles v. Domino's Pizza – accessibility reaches the Supreme Court (2016–2021)

Guillermo Robles, a blind user from California, tried to order pizza on the Domino's website and app using a screen reader. He could not, because many elements had no accessible labels and the ordering flow could not be completed with assistive technology. In 2016 he sued the company, invoking the *Americans with Disabilities Act* (ADA).

Domino's argued that the law, passed in 1990, did not apply to websites. In 2019 the Court of Appeals for the Ninth Circuit ruled that the ADA did apply to the website and the app, because they were connected to the company's physical restaurants. Domino's asked the US Supreme Court to review the case, and in October 2019 the Supreme Court **declined**, leaving the ruling in place. In 2021 the trial court ruled in favour of the plaintiff.

The case triggered a wave of accessibility checks in American e-commerce and became an argument used by QA teams around the world to obtain time and budget for accessibility testing.

**The lesson for the tester**: a form that "works perfectly" with a mouse can be completely unusable for a blind user. The keyboard test and the label checks from Chapter 5 are not a luxury. They are, more and more often, a **legal requirement**. For products sold in the EU this has been explicitly true since June 2025, when the European Accessibility Act started to apply.

> 💡 **Did you know?** In the next session we go below the interface, into the communication layer between the browser and the server: **the API**. You will discover that much of the information you saw today in the *Network* tab is, in fact, API conversations that you can test directly, without any graphical interface.


<InteractiveChallenge id="qa-s7-3" />
