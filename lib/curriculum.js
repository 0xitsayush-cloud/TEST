// Shared curriculum: the single source of truth for tracks and lessons.
// The API imports this for certificate gating and progress validation.
// The frontend embeds the same LESSONS object between the CURRICULUM
// markers in index.html. After editing lessons here, run:
//   node scripts/sync-curriculum.mjs
// to refresh the embedded copy, so frontend and backend never drift.

export const TRACKS = [
 {
  "id": "foundations",
  "title": "HTML, CSS and the Modern Web",
  "lessonIds": [
   "lesson-1",
   "lesson-2",
   "lesson-3",
   "lesson-4"
  ]
 },
 {
  "id": "javascript",
  "title": "JavaScript: The Hard Parts",
  "lessonIds": [
   "lesson-1",
   "lesson-2",
   "lesson-3",
   "lesson-4"
  ]
 },
 {
  "id": "react",
  "title": "React and Modern UI Engineering",
  "lessonIds": [
   "lesson-1",
   "lesson-2",
   "lesson-3",
   "lesson-4"
  ]
 },
 {
  "id": "node",
  "title": "Node APIs and System Design",
  "lessonIds": [
   "lesson-1",
   "lesson-2",
   "lesson-3",
   "lesson-4"
  ]
 },
 {
  "id": "fastapi",
  "title": "Python Backend with FastAPI",
  "lessonIds": [
   "lesson-1",
   "lesson-2",
   "lesson-3",
   "lesson-4"
  ]
 },
 {
  "id": "studio",
  "title": "Full-Stack Product Studio",
  "lessonIds": [
   "lesson-1",
   "lesson-2",
   "lesson-3",
   "lesson-4"
  ]
 },
 {
  "id": "saas",
  "title": "Build and Ship a SaaS",
  "lessonIds": [
   "lesson-1",
   "lesson-2",
   "lesson-3",
   "lesson-4"
  ]
 },
 {
  "id": "ai-eng",
  "title": "AI Engineering with LLMs",
  "lessonIds": [
   "lesson-1",
   "lesson-2",
   "lesson-3",
   "lesson-4"
  ]
 },
 {
  "id": "data",
  "title": "Data Pipelines and ML Systems",
  "lessonIds": [
   "lesson-1",
   "lesson-2",
   "lesson-3",
   "lesson-4"
  ]
 }
];

export const LESSONS = {
 "foundations": [
  {
   "id": "lesson-1",
   "title": "How the browser renders a page",
   "minutes": 12,
   "intro": [
    "When you open a web page, the browser first downloads the HTML file. It reads that HTML from top to bottom and builds a tree of elements called the DOM. Each heading, paragraph, image, and button becomes a node in that tree, nested inside its parent element.",
    "Next, the browser reads your CSS and works out how each element should look, a step called style calculation. It then figures out sizes and positions in layout, paints pixels on screen, and may composite layers for scrolling and animation. Understanding this order explains why blocking scripts or huge images can make a page feel slow."
   ],
   "points": [
    "HTML becomes the DOM, a live tree the browser and JavaScript can read and change",
    "CSS is matched to elements to compute final styles like color, font size, and spacing",
    "Layout calculates exact sizes and positions, and changes here can be expensive",
    "Paint and composite draw pixels and layers, so transform and opacity animate most smoothly"
   ],
   "code": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>My First Page</title>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n  <main>\n    <h1>Hello, web</h1>\n    <p>This paragraph becomes a DOM node.</p>\n  </main>\n  <script src=\"app.js\" defer></script>\n</body>\n</html>",
   "exercise": "Create a simple page with a heading, paragraph, and image. Open DevTools, inspect the Elements panel to find each DOM node, then change the heading text directly in DevTools and watch the page update without reloading.",
   "quiz": {
    "q": "What does the browser build first from your HTML?",
    "options": [
     "The DOM tree of elements",
     "A screenshot of the page",
     "The JavaScript call stack",
     "A database of users"
    ],
    "answer": 0,
    "explain": "The browser parses HTML into the DOM, a tree of nodes that CSS styles and JavaScript can change."
   }
  },
  {
   "id": "lesson-2",
   "title": "Grid layouts without the guesswork",
   "minutes": 14,
   "intro": [
    "CSS Grid lets you lay out items in rows and columns at the same time. You define tracks on the parent container, and children flow into the cells you created. This is ideal for galleries, dashboards, and page layouts where alignment in both directions matters.",
    "The fr unit shares leftover space proportionally, so 1fr 2fr makes the second column twice as wide as the first. With repeat and minmax, you can make a responsive grid that adds or removes columns automatically, without writing a media query for every screen size."
   ],
   "points": [
    "Set display: grid on the parent, then define columns and rows as tracks",
    "The fr unit divides free space, so layouts stay proportional at any width",
    "gap adds consistent spacing between tracks without margins on every item",
    "repeat(auto-fit, minmax(220px, 1fr)) creates columns that wrap automatically"
   ],
   "code": ".gallery {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 1rem;\n  padding: 1rem;\n}\n.card {\n  background: #eef2ff;\n  border-radius: 12px;\n  padding: 1rem;\n}\n.card h3 {\n  margin-top: 0;\n}",
   "exercise": "Build a gallery of six cards using the code above. Resize the browser window slowly and note when columns drop. Then change 220px to 160px and describe how the layout changes.",
   "quiz": {
    "q": "In grid-template-columns: 1fr 2fr, how wide is the second column compared to the first?",
    "options": [
     "Half as wide",
     "Twice as wide",
     "Exactly 2 pixels wider",
     "The same width"
    ],
    "answer": 1,
    "explain": "fr shares free space by proportion, so 2fr gets twice the share of 1fr."
   }
  },
  {
   "id": "lesson-3",
   "title": "Forms people can actually use",
   "minutes": 13,
   "intro": [
    "A good form helps people finish quickly and without mistakes. Every input needs a visible label linked with for and id, so screen readers announce it and clicking the label focuses the field. Choosing the right input type, like email or tel, also gives mobile users the correct keyboard.",
    "Validate kindly: mark required fields clearly, show errors next to the field that needs fixing, and keep the values the user already typed. Never rely on placeholder text as a label, because it disappears as soon as typing starts and is often hard to read."
   ],
   "points": [
    "Link each label to its input with matching for and id attributes",
    "Use specific input types like email, tel, and date for better keyboards and checks",
    "Group related fields with fieldset and legend, for example shipping address",
    "Show clear error text near the field and describe it with aria-describedby"
   ],
   "code": "<form action=\"/signup\" method=\"post\">\n  <label for=\"name\">Full name</label>\n  <input id=\"name\" name=\"name\" autocomplete=\"name\" required>\n\n  <label for=\"email\">Email address</label>\n  <input id=\"email\" name=\"email\" type=\"email\"\n         autocomplete=\"email\" required\n         aria-describedby=\"email-hint\">\n  <p id=\"email-hint\">We only email about your account.</p>\n\n  <button type=\"submit\">Create account</button>\n</form>",
   "exercise": "Build a signup form with name, email, and password fields. Try submitting it empty, then with an invalid email. Check that each label click focuses its field and that errors are easy to find.",
   "quiz": {
    "q": "Why should placeholder text not replace a label?",
    "options": [
     "Placeholders only work in one browser",
     "Labels are only for styling",
     "Placeholders make forms load slower",
     "Placeholders disappear when typing and may not be read as labels"
    ],
    "answer": 3,
    "explain": "A real label stays visible, is announced by screen readers, and gives a larger click target."
   }
  },
  {
   "id": "lesson-4",
   "title": "Capstone: a portfolio that loads fast",
   "minutes": 18,
   "intro": [
    "Your portfolio is often the first thing an employer or client sees, so it should load quickly and read clearly on any device. Start with semantic HTML: header, main, section, and footer tell browsers and assistive tools what each part of the page means.",
    "Then keep it light. Compress images, set width and height to prevent layout shifts, lazy load images below the fold, and avoid loading heavy libraries for simple effects. Measure with Lighthouse in DevTools and fix the biggest warnings first."
   ],
   "points": [
    "Use semantic landmarks like header, main, nav, and footer for structure",
    "Set image width and height so the page does not jump while loading",
    "Add loading=\"lazy\" to below the fold images to save bandwidth early",
    "Test with Lighthouse and keyboard only navigation before you publish"
   ],
   "code": "<header>\n  <nav aria-label=\"Main\">\n    <a href=\"#work\">Work</a>\n    <a href=\"#about\">About</a>\n  </nav>\n</header>\n<main>\n  <section id=\"work\">\n    <h1>Projects by Alex</h1>\n    <img src=\"project.webp\" width=\"800\" height=\"450\"\n         alt=\"Screenshot of a budgeting app dashboard\"\n         loading=\"lazy\">\n  </section>\n</main>",
   "exercise": "Build a one page portfolio with a header, three projects, and an about section. Run Lighthouse, fix at least two suggestions, and confirm you can tab through every link in a sensible order.",
   "quiz": {
    "q": "Why set width and height on images?",
    "options": [
     "To hide the image on mobile",
     "To make images sharper",
     "To reserve space and prevent layout shifts",
     "To compress the image file"
    ],
    "answer": 2,
    "explain": "Known dimensions let the browser reserve the right space before the image downloads, so content does not jump."
   }
  }
 ],
 "javascript": [
  {
   "id": "lesson-1",
   "title": "Closures, finally clicked",
   "minutes": 15,
   "intro": [
    "A closure is a function that remembers variables from where it was created, even after that outer function has finished running. Think of it as a backpack: the inner function carries the variables it needs wherever it goes.",
    "Closures power everyday patterns like counters, private state, and event handlers that remember which item was clicked. Each call to the outer function creates a fresh backpack, so two counters made the same way stay independent."
   ],
   "points": [
    "A closure combines a function with the variables in scope where it was defined",
    "Inner functions keep access to outer variables after the outer call returns",
    "Each outer call creates separate variables, so instances do not share state",
    "Closures are a clean way to keep data private without a class"
   ],
   "code": "function makeCounter() {\n  let count = 0;\n  return function () {\n    count += 1;\n    return count;\n  };\n}\n\nconst a = makeCounter();\nconst b = makeCounter();\nconsole.log(a()); // 1\nconsole.log(a()); // 2\nconsole.log(b()); // 1, separate count",
   "exercise": "Write a makeGreeter(name) function that returns a function greeting that name. Create two greeters with different names and confirm each remembers its own name. Then build a counter that can also reset.",
   "quiz": {
    "q": "In the counter example, why does b() return 1 after a() returned 2?",
    "options": [
     "Each makeCounter call creates its own count",
     "console.log resets the value",
     "Functions always start at 1",
     "b shares the same count variable"
    ],
    "answer": 0,
    "explain": "Every call to makeCounter creates a new count variable, and each returned function closes over its own one."
   }
  },
  {
   "id": "lesson-2",
   "title": "The event loop, visualised",
   "minutes": 16,
   "intro": [
    "JavaScript runs one thing at a time on a single thread. When you call a function, it goes on the call stack. When it returns, it comes off. Long running code blocks everything else, including clicks and animations, until it finishes.",
    "Timers, network responses, and promises do not run immediately. Their callbacks wait in queues, and the event loop moves them onto the stack only when the stack is empty. Promise callbacks, called microtasks, run before timer callbacks, which is why their order often surprises beginners."
   ],
   "points": [
    "The call stack runs synchronous code one function at a time",
    "setTimeout callbacks wait in the task queue until the stack is clear",
    "Promise then callbacks are microtasks and run before the next timer task",
    "Heavy synchronous loops freeze the page, so split work into smaller chunks"
   ],
   "code": "console.log(\"1: start\");\n\nsetTimeout(() => {\n  console.log(\"2: timer\");\n}, 0);\n\nPromise.resolve().then(() => {\n  console.log(\"3: promise\");\n});\n\nconsole.log(\"4: end\");\n// Output: 1, 4, 3, 2",
   "exercise": "Predict the output of the code before running it in the console. Then add a second promise and a second timer, predict again, and explain the order using stack, microtasks, and tasks.",
   "quiz": {
    "q": "With a 0ms timer and a resolved promise, which callback runs first?",
    "options": [
     "They run at the same time",
     "The timer callback",
     "The promise callback",
     "Whichever was written first"
    ],
    "answer": 2,
    "explain": "Promise callbacks are microtasks, and the event loop drains microtasks before taking the next timer task."
   }
  },
  {
   "id": "lesson-3",
   "title": "Fetch, abort, retry",
   "minutes": 17,
   "intro": [
    "fetch asks a server for data and returns a promise. You await the response, check response.ok because HTTP errors like 404 do not reject the promise, then read the body with response.json(). Always handle the failure case so users see a helpful message instead of a blank screen.",
    "Real networks are messy. Use AbortController to cancel a request that is no longer needed, for example when a user types a new search. For temporary failures, retry a small number of times with a short delay, and stop retrying on client errors like 400 that will never succeed."
   ],
   "points": [
    "Check response.ok, since fetch only rejects on network failure or abort",
    "AbortController cancels in flight requests and prevents stale results",
    "Retry only temporary failures, with a limit and growing delay between tries",
    "Show loading, success, and error states so the interface never looks stuck"
   ],
   "code": "async function loadUsers(signal) {\n  const res = await fetch(\"/api/users\", { signal });\n  if (!res.ok) throw new Error(\"Request failed: \" + res.status);\n  return res.json();\n}\n\nconst controller = new AbortController();\nloadUsers(controller.signal)\n  .then(users => console.log(users.length))\n  .catch(err => {\n    if (err.name !== \"AbortError\") console.error(err);\n  });\n// controller.abort(); // cancel if no longer needed",
   "exercise": "Fetch a list from a public test API and render the names. Add a cancel button using AbortController, then simulate a failure with a bad URL and show a friendly error with a retry button.",
   "quiz": {
    "q": "What happens when fetch receives a 404 response?",
    "options": [
     "The promise rejects automatically",
     "The promise resolves and response.ok is false",
     "The browser retries automatically",
     "The page reloads"
    ],
    "answer": 1,
    "explain": "fetch resolves for HTTP error statuses, so you must check response.ok yourself."
   }
  },
  {
   "id": "lesson-4",
   "title": "Capstone: a real-time kanban board",
   "minutes": 20,
   "intro": [
    "A kanban board turns many small skills into one real app: rendering lists from data, handling drag and drop or move buttons, and saving state so a refresh does not lose work. Start by modelling the board as data, with columns and cards as plain objects, and render the interface from that data.",
    "For real time updates, a server can push changes over WebSockets or Server-Sent Events. When a message arrives, update your data first, then re-render. Keep functions small: one to render, one to move a card, one to save. That structure makes bugs far easier to find."
   ],
   "points": [
    "Keep one source of truth: a data model of columns and cards",
    "Render the board from data instead of editing the DOM by hand",
    "Save to localStorage first, then sync to a server when you add accounts",
    "Handle incoming real time events by updating data, then re-rendering"
   ],
   "code": "const board = {\n  todo: [{ id: 1, title: \"Write outline\" }],\n  doing: [],\n  done: []\n};\n\nfunction moveCard(id, from, to) {\n  const index = board[from].findIndex(c => c.id === id);\n  const [card] = board[from].splice(index, 1);\n  board[to].push(card);\n  render(board);\n  localStorage.setItem(\"board\", JSON.stringify(board));\n}",
   "exercise": "Build a three column board where you can add a card, move it left or right with buttons, and delete it. Save to localStorage and confirm your board survives a page refresh.",
   "quiz": {
    "q": "Why render the board from a data model instead of moving DOM nodes directly?",
    "options": [
     "DOM nodes cannot be moved",
     "It avoids writing any functions",
     "It uses less electricity",
     "Data stays the source of truth, so saving and syncing stay consistent"
    ],
    "answer": 3,
    "explain": "If data drives the display, saving, reloading, and real time updates all use the same reliable model."
   }
  }
 ],
 "react": [
  {
   "id": "lesson-1",
   "title": "Thinking in components",
   "minutes": 14,
   "intro": [
    "React apps are built from components: small, reusable pieces of interface like a Button, a Card, or a SearchBar. Each component receives inputs called props and returns a description of what to show. Splitting a page this way lets you build, test, and reuse each piece on its own.",
    "Start by sketching the page and drawing boxes around repeated or self contained parts. Data flows down through props from parent to child. When a child needs to tell a parent something happened, the parent passes a callback function as a prop, like onSelect."
   ],
   "points": [
    "A component is a function that takes props and returns UI",
    "Props flow down from parent to child and should not be mutated",
    "Pass callback props up the tree to report clicks and changes",
    "Name components with a capital letter so React treats them as components"
   ],
   "code": "function ProfileCard({ name, role, onFollow }) {\n  return (\n    <article className=\"card\">\n      <h2>{name}</h2>\n      <p>{role}</p>\n      <button onClick={onFollow}>Follow</button>\n    </article>\n  );\n}\n\nexport default function App() {\n  return <ProfileCard name=\"Maya\" role=\"Designer\"\n    onFollow={() => alert(\"Following Maya\")} />;\n}",
   "exercise": "Take a profile page design and split it into at least three components. Render a list of three ProfileCards from an array of people, passing different props to each one.",
   "quiz": {
    "q": "How does a child component tell its parent that a button was clicked?",
    "options": [
     "It writes to localStorage",
     "It edits the parent props directly",
     "It calls a callback function passed as a prop",
     "It reloads the page"
    ],
    "answer": 2,
    "explain": "Parents pass callback props down, and children call them to report events back up."
   }
  },
  {
   "id": "lesson-2",
   "title": "State: local, server, or URL?",
   "minutes": 16,
   "intro": [
    "Not all state belongs in useState. Local state is for things only one component cares about, like whether a menu is open. Server state is data fetched from an API, which needs caching, refetching, and loading states, so tools like React Query handle it better than manual effects.",
    "URL state lives in the address bar: search terms, filters, and page numbers. Putting it in the URL means links can be shared, the back button works, and a refresh keeps your place. Choosing the right home for each piece of state prevents many confusing bugs."
   ],
   "points": [
    "Use local state for UI details like open menus and form drafts",
    "Use a data fetching library for server state caching and refetching",
    "Put shareable filters and search terms in the URL search params",
    "Avoid copying props into state, since the copies can fall out of sync"
   ],
   "code": "import { useState } from \"react\";\n\nfunction SearchBox({ initial, onSearch }) {\n  const [query, setQuery] = useState(initial);\n  return (\n    <form onSubmit={e => { e.preventDefault(); onSearch(query); }}>\n      <label htmlFor=\"q\">Search courses</label>\n      <input id=\"q\" value={query}\n             onChange={e => setQuery(e.target.value)} />\n      <button type=\"submit\">Search</button>\n    </form>\n  );\n}",
   "exercise": "List every piece of state in a course search page and label each one local, server, or URL. Then move the search term into the URL so copying the link restores the same results.",
   "quiz": {
    "q": "Where should a shareable product filter usually live?",
    "options": [
     "In a hidden local variable",
     "In the URL search params",
     "Only in a CSS class",
     "In the component name"
    ],
    "answer": 1,
    "explain": "URL state can be shared, bookmarked, and restored on refresh, and the back button works as users expect."
   }
  },
  {
   "id": "lesson-3",
   "title": "Design systems that scale",
   "minutes": 15,
   "intro": [
    "A design system is a shared set of components, colors, spacing, and rules that keeps a product consistent as it grows. Instead of every page inventing its own button, teams use one Button with agreed variants for primary, secondary, and danger actions.",
    "Start small: define design tokens for color, spacing, and font sizes as CSS variables, then build core components like Button, Input, and Card on top of them. Document each component with examples, including disabled and error states, so others can use it correctly without guessing."
   ],
   "points": [
    "Design tokens store colors, spacing, and type sizes in one place",
    "Build a few core components well before adding many variants",
    "Document props and states with live examples people can copy",
    "Check contrast and focus styles so components stay accessible by default"
   ],
   "code": ":root {\n  --color-primary: #4f46e5;\n  --space-2: 0.5rem;\n  --space-4: 1rem;\n  --radius: 10px;\n}\n.btn-primary {\n  background: var(--color-primary);\n  color: white;\n  padding: var(--space-2) var(--space-4);\n  border: none;\n  border-radius: var(--radius);\n}",
   "exercise": "Define tokens for your brand colors and spacing, then build Button and Card components that use only those tokens. Change the primary color token once and confirm every button updates.",
   "quiz": {
    "q": "What is a design token?",
    "options": [
     "A type of React hook",
     "A paid plugin",
     "A login password",
     "A named value for color, spacing, or type reused across components"
    ],
    "answer": 3,
    "explain": "Tokens give shared design values one name and one place to change them."
   }
  },
  {
   "id": "lesson-4",
   "title": "Capstone: a SaaS dashboard",
   "minutes": 20,
   "intro": [
    "A SaaS dashboard combines everything: authenticated routes, data tables, charts, filters in the URL, and clear loading and empty states. Plan the layout first with a sidebar, header, and main content area, then build each widget as its own component with its own data needs.",
    "Handle the unglamorous states well. Show skeleton loaders while data loads, a friendly message when a list is empty, and a retry option when a request fails. Add keyboard friendly navigation and test at mobile widths, since real users will check metrics from their phones."
   ],
   "points": [
    "Split the dashboard into layout, navigation, and independent widgets",
    "Give every widget loading, empty, and error states, not just success",
    "Keep filters in the URL so views can be shared with teammates",
    "Protect routes so signed out users are sent to the login page"
   ],
   "code": "function StatCard({ label, value, change }) {\n  const positive = change >= 0;\n  return (\n    <section className=\"stat-card\">\n      <h3>{label}</h3>\n      <p className=\"stat-value\">{value}</p>\n      <p className={positive ? \"up\" : \"down\"}>\n        {positive ? \"+\" : \"\"}{change}% this week\n      </p>\n    </section>\n  );\n}",
   "exercise": "Build a dashboard with a sidebar, three stat cards, and a table of recent signups. Add a date filter stored in the URL, plus loading and empty states you can toggle to test.",
   "quiz": {
    "q": "Why does each dashboard widget need its own loading and error states?",
    "options": [
     "So one slow or failing request does not blank the whole dashboard",
     "Because React requires it",
     "To avoid using props",
     "So the page looks busier"
    ],
    "answer": 0,
    "explain": "Independent states let the rest of the dashboard stay useful while one widget loads or recovers from an error."
   }
  }
 ],
 "fastapi": [
  {
   "code": "from fastapi import FastAPI\nfrom pydantic import BaseModel\napp = FastAPI()\nclass Note(BaseModel):\n    title: str\n    done: bool = False\nnotes: list[Note] = []\n@app.post('/notes', status_code=201)\ndef create_note(note: Note):\n    notes.append(note)\n    return note\n@app.get('/notes')\ndef list_notes(limit: int = 10):\n    return notes[:limit]",
   "exercise": "Install fastapi and uvicorn, save the example as main.py, and run: uvicorn main:app --reload. Open /docs, create a note, then send a note with a missing title and read the 422 response.",
   "id": "lesson-1",
   "intro": [
    "FastAPI is a Python web framework that uses type hints to do work for you. When you annotate a function parameter as int or define a Pydantic model for a request body, FastAPI validates incoming data, converts types, and returns a clear 422 error when something is wrong, all without hand-written checking code.",
    "You also get interactive documentation for free at /docs, generated from your types and docstrings. That makes it easy to try endpoints in the browser while you build. Start with one file, run it with uvicorn, and grow into routers and modules as the app gets bigger."
   ],
   "minutes": 12,
   "points": [
    "Type hints drive validation, conversion, and the generated documentation",
    "Use Pydantic models to describe request and response bodies",
    "Invalid input returns a 422 with details about which field failed",
    "Run the app with uvicorn and explore it at /docs while developing"
   ],
   "quiz": {
    "answer": 2,
    "explain": "FastAPI validates input against your types and Pydantic models, returning a 422 with field-level details instead of crashing or storing bad data.",
    "options": [
     "The value is stored as a string anyway",
     "The server crashes with a traceback",
     "FastAPI returns a 422 validation error",
     "The field is silently set to zero"
    ],
    "q": "In FastAPI, what happens when a client sends a string where your model expects an integer field that cannot be converted?"
   },
   "title": "Typed endpoints in minutes"
  },
  {
   "code": "import os\nfrom datetime import datetime, timedelta, timezone\nimport jwt\nfrom fastapi import Depends, HTTPException\nfrom fastapi.security import HTTPBearer\nsecurity, SECRET = HTTPBearer(), os.environ['JWT_SECRET']\ndef make_token(user_id: int) -> str:\n    payload = {'sub': str(user_id),\n        'exp': datetime.now(timezone.utc) + timedelta(minutes=30)}\n    return jwt.encode(payload, SECRET, algorithm='HS256')\ndef current_user(creds=Depends(security)) -> int:\n    try:\n        data = jwt.decode(creds.credentials, SECRET, algorithms=['HS256'])\n    except jwt.PyJWTError:\n        raise HTTPException(status_code=401, detail='invalid token')\n    return int(data['sub'])",
   "exercise": "Extend the example with a POST /login route that checks a hard-coded demo user with a hashed password and returns a token. Call GET /me with and without the token and confirm you get 200 and 401.",
   "id": "lesson-2",
   "intro": [
    "A JSON Web Token, or JWT, is a signed token a server gives a client after login. The client sends it back in an Authorization header, and the server verifies the signature to trust the claims inside, such as the user id and an expiry time. Signing proves the token was not tampered with, but the contents are readable, so never put secrets in a JWT.",
    "Doing auth properly means a few non-negotiables: hash passwords with a slow algorithm such as bcrypt or argon2, never store them in plain text, keep token lifetimes short, load the signing secret from an environment variable, and check permissions on every protected endpoint, not just at login."
   ],
   "minutes": 15,
   "points": [
    "Hash passwords with bcrypt or argon2, never store plain text passwords",
    "Keep JWT expiry short and load the signing secret from the environment",
    "A JWT is signed, not encrypted: anyone can read its contents",
    "Verify the token and the user permissions on every protected request"
   ],
   "quiz": {
    "answer": 2,
    "explain": "A JWT is signed, not encrypted. Anyone can decode and read the payload, so keep secrets out and set a short expiry.",
    "options": [
     "Their contents are encrypted and hidden from the client",
     "They should contain the user password for verification",
     "They are signed so tampering is detectable, but contents are readable",
     "They never need an expiry time"
    ],
    "q": "Which statement about JWTs is true?"
   },
   "title": "Auth with JWT, done properly"
  },
  {
   "code": "from fastapi import BackgroundTasks, FastAPI\nfrom pydantic import BaseModel, EmailStr\n\napp = FastAPI()\n\nclass Signup(BaseModel):\n    email: EmailStr\n\ndef send_welcome(email: str) -> None:\n    # Replace with a real mail provider call.\n    print(f'Sending welcome email to {email}')\n\n@app.post('/signup', status_code=201)\ndef signup(data: Signup, tasks: BackgroundTasks):\n    tasks.add_task(send_welcome, data.email)\n    return {'ok': True, 'email': data.email}",
   "exercise": "Run the example and post a signup request. Confirm the response returns immediately and the welcome message prints in the server terminal a moment later. Then add a time.sleep(3) in send_welcome and notice the response is still fast.",
   "id": "lesson-3",
   "intro": [
    "Sending email inside a request makes the user wait on an external mail server, and if that server is slow or down, your signup fails for a reason that has nothing to do with signup. FastAPI has a simple built-in tool for light work: BackgroundTasks runs a function after the response is sent, which is perfect for a welcome email or a log write.",
    "For heavier or must-not-lose work, use a real job queue such as Celery or RQ with Redis. Jobs survive restarts, can retry with backoff, and run on separate worker machines. A good rule: if losing the task would upset a user or lose money, it belongs in a queue, not in a background task."
   ],
   "minutes": 13,
   "points": [
    "Use BackgroundTasks for light, best-effort work after the response",
    "Use a queue with Redis for jobs that must survive restarts and retries",
    "Respond first, then send email, so mail outages do not break signup",
    "Make email jobs safe to retry so users do not get duplicates"
   ],
   "quiz": {
    "answer": 1,
    "explain": "BackgroundTasks run in the same process and are lost if it restarts. A queue stores jobs durably and retries them, which matters for important work.",
    "options": [
     "When the job is a quick log write",
     "When the job must survive a server restart and retry on failure",
     "When you want the response to wait for the job",
     "When the job takes under a millisecond"
    ],
    "q": "When is a real job queue better than FastAPI BackgroundTasks?"
   },
   "title": "Background jobs and email"
  },
  {
   "code": "from datetime import datetime\nfrom fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel\napp = FastAPI()\nbookings: set[tuple[int, datetime]] = set()\nclass Booking(BaseModel):\n    room_id: int\n    starts_at: datetime\n@app.post('/bookings', status_code=201)\ndef create_booking(booking: Booking):\n    key = (booking.room_id, booking.starts_at)\n    if key in bookings:\n        raise HTTPException(status_code=409, detail='slot already booked')\n    bookings.add(key)\n    return {'room_id': booking.room_id, 'starts_at': booking.starts_at}",
   "exercise": "Build the booking endpoint, then send the same booking twice. Confirm the first returns 201 and the second returns 409. Add a GET /bookings route that lists what is taken.",
   "id": "lesson-4",
   "intro": [
    "A booking API has one hard problem at its center: two people must never book the same slot. The fix lives in the database. Put a unique constraint on the resource and time slot, or check availability inside a transaction that locks the relevant rows, so the second booking fails cleanly with a 409 conflict instead of double-booking.",
    "Build the capstone in layers: typed endpoints for listing availability, JWT auth so bookings belong to a user, a background task or queue job for the confirmation email, and clear error responses for conflicts and invalid times. Write tests for the race condition case, because that is the bug your users will actually hit."
   ],
   "minutes": 18,
   "points": [
    "Prevent double-booking with a unique constraint or a locking transaction",
    "Return 409 conflict when a slot is taken, so clients can show alternatives",
    "Tie every booking to the authenticated user from the JWT",
    "Send confirmation email in the background, not inside the booking request"
   ],
   "quiz": {
    "answer": 0,
    "explain": "409 conflict signals that the request clashes with the current state of the resource, which is exactly a slot that is already booked.",
    "options": [
     "409 conflict, the slot is already taken",
     "201, both bookings succeed",
     "404, the room does not exist",
     "422, the time format is wrong"
    ],
    "q": "Two users try to book the same room at the same time. What should the second request get?"
   },
   "title": "Capstone: a booking platform API"
  }
 ],
 "node": [
  {
   "code": "import express from 'express';\nconst app = express();\napp.use(express.json());\napp.get('/health', (req, res) => res.json({ ok: true }));\napp.post('/users', (req, res) => {\n  const { email } = req.body ?? {};\n  if (!email || !email.includes('@')) {\n    return res.status(400).json({ error: 'valid email required' });\n  }\n  return res.status(201).json({ id: Date.now(), email });\n});\napp.use((err, req, res, next) => {\n  console.error(err);\n  res.status(500).json({ error: 'internal error' });\n});\napp.listen(3000);",
   "exercise": "Create an Express app with a GET /health route and a POST /notes route. Reject an empty title with a 400 and a JSON error, return 201 with the created note otherwise, and test both cases with curl.",
   "id": "lesson-1",
   "intro": [
    "An API is a contract: a client sends a request, your server sends a predictable response. Reliable APIs validate every input, return clear status codes, and never leak a raw error or stack trace to the client. Use 200 for success, 201 for a created resource, 400 for bad input, 404 for a missing resource, and 500 only for a genuine server fault.",
    "Most outages are boring: a missing timeout, an unhandled rejected promise, or one slow database query blocking everything else. Add a health check endpoint, set timeouts on calls to other services, log errors with a request id, and shut down gracefully so in-flight requests can finish when you deploy a new version."
   ],
   "minutes": 14,
   "points": [
    "Validate input at the edge and reject bad data with a 400 before it reaches your business logic",
    "Return consistent JSON shapes for success and error, so clients can parse both the same way",
    "Set timeouts on every outbound call, a slow dependency should not hang your whole server",
    "Log with a request id and handle shutdown signals so deploys do not drop live requests"
   ],
   "quiz": {
    "answer": 1,
    "explain": "400 means bad request: the client sent invalid input, so the client can fix it and retry. 500 is reserved for faults on the server side.",
    "options": [
     "200, because the server received the request",
     "400, because the client sent invalid input",
     "404, because the field was not found",
     "500, because the request failed"
    ],
    "q": "A client sends a request with a missing required field. Which status code should your API return?"
   },
   "title": "APIs that do not fall over"
  },
  {
   "code": "CREATE TABLE users (\n  id SERIAL PRIMARY KEY,\n  email TEXT UNIQUE NOT NULL\n);\nCREATE TABLE orders (\n  id SERIAL PRIMARY KEY,\n  user_id INT NOT NULL REFERENCES users(id),\n  total_cents INT NOT NULL CHECK (total_cents >= 0)\n);\nCREATE INDEX idx_orders_user ON orders(user_id);\nBEGIN;\nINSERT INTO users (email) VALUES ('a@example.com')\n  RETURNING id;\nINSERT INTO orders (user_id, total_cents) VALUES (1, 2599);\nCOMMIT;",
   "exercise": "In a local Postgres or a free hosted database, create users and orders tables with the constraints above. Try inserting a duplicate email and an order for a missing user, and note the errors Postgres gives you.",
   "id": "lesson-2",
   "intro": [
    "Postgres stores data in tables with rows and columns, and it enforces rules you declare: primary keys identify rows, foreign keys link tables, unique constraints prevent duplicates, and not null stops empty values sneaking in. Let the database enforce these rules instead of hoping every part of your code remembers to check.",
    "Two tools matter most day to day. An index is like a book index: it makes lookups on a column fast, at the cost of a little write speed and storage. A transaction groups several changes so they all succeed or all roll back together, which is how you move money or reserve stock without ending up half done."
   ],
   "minutes": 15,
   "points": [
    "Use constraints such as primary key, foreign key, unique, and not null to protect your data",
    "Add an index on columns you filter or join by often, then check with EXPLAIN",
    "Wrap multi-step changes in a transaction so they succeed or fail as one unit",
    "Always use parameterized queries with placeholders, never string-build SQL from user input"
   ],
   "quiz": {
    "answer": 0,
    "explain": "Parameterized queries keep user values separate from the SQL text, so an attacker cannot inject extra SQL commands through an input field.",
    "options": [
     "They prevent SQL injection by sending values separately from the query",
     "They make every query run instantly",
     "They remove the need for indexes",
     "They let you skip transactions"
    ],
    "q": "Why should you use parameterized queries instead of building SQL strings with user input?"
   },
   "title": "Postgres like an engineer"
  },
  {
   "code": "import express from 'express';\nconst app = express();\nconst hits = new Map();\nfunction rateLimit(req, res, next) {\n  const now = Date.now();\n  const list = (hits.get(req.ip) ?? []).filter(t => now - t < 60_000);\n  if (list.length >= 30) {\n    return res.status(429).json({ error: 'too many requests' });\n  }\n  list.push(now);\n  hits.set(req.ip, list);\n  next();\n}\napp.use(rateLimit);\napp.get('/ping', (req, res) => res.json({ pong: true }));\napp.listen(3000);",
   "exercise": "Add the rate limit above to a small Express app, set the limit to 5 requests per minute, and use a loop in your terminal to hit the endpoint 7 times. Confirm the last requests return 429.",
   "id": "lesson-3",
   "intro": [
    "Some work should not happen inside a web request. Sending email, resizing images, or calling a slow third party can take seconds, so you put a job on a queue and respond immediately. A separate worker process picks jobs up in the background, retries failures, and keeps your API fast even when traffic spikes.",
    "A cache stores a copy of expensive results close at hand, often in Redis, so repeated reads skip the database. A rate limit caps how many requests one client can make in a window, protecting you from abuse and runaway scripts. Both need a plan for staleness: set an expiry on cached values and return a clear 429 when a client is over the limit."
   ],
   "minutes": 14,
   "points": [
    "Move slow work to a background queue and answer the request right away",
    "Cache hot, read-heavy data with an expiry, and decide how stale is acceptable",
    "Rate limit by user or IP address and return 429 with a retry hint",
    "Make jobs safe to retry: running the same job twice should not double-charge or double-send"
   ],
   "quiz": {
    "answer": 2,
    "explain": "Email sending is slow and does not need to block the response. Queuing it lets the API reply fast while a worker sends and retries the email.",
    "options": [
     "Cache the signup response in Redis",
     "Raise the rate limit for new users",
     "Put the email on a background queue and respond immediately",
     "Remove email validation"
    ],
    "q": "Your signup endpoint sends a welcome email and sometimes takes 4 seconds. What is the best fix?"
   },
   "title": "Queues, caches and rate limits"
  },
  {
   "code": "app.post('/payments', async (req, res) => {\n  const key = req.get('Idempotency-Key');\n  const { fromId, toId, amountCents } = req.body ?? {};\n  if (!key) return res.status(400).json({ error: 'key required' });\n  if (!Number.isInteger(amountCents) || amountCents <= 0) {\n    return res.status(400).json({ error: 'invalid amount' });\n  }\n  const existing = await db.findPaymentByKey(key);\n  if (existing) return res.status(200).json(existing);\n  const payment = await db.transaction(async (tx) => {\n    await tx.debit(fromId, amountCents);\n    await tx.credit(toId, amountCents);\n    return tx.insertPayment({ key, fromId, toId, amountCents });\n  });\n  return res.status(201).json(payment);\n});",
   "exercise": "Build a POST /payments endpoint with an in-memory store. Send the same request twice with the same Idempotency-Key header and confirm the balance only changes once and both responses match.",
   "id": "lesson-4",
   "intro": [
    "A payments-grade API assumes networks fail and clients retry. The key idea is idempotency: if a client sends the same payment request twice with the same idempotency key, you return the original result instead of charging twice. Store the key with the outcome, and check for it before doing any work.",
    "Combine everything from this track: validate input, use a database transaction for the balance change and the payment record, queue receipts and webhooks for background delivery, rate limit the endpoint, and log every step with a request id. Then test the failure cases on purpose: duplicate requests, insufficient funds, and a crash halfway through."
   ],
   "minutes": 18,
   "points": [
    "Require an idempotency key on payment requests and store the result with it",
    "Change balances and write the payment record inside one transaction",
    "Record amounts in integer cents to avoid floating point rounding errors",
    "Test retries, duplicates, and partial failures, not just the happy path"
   ],
   "quiz": {
    "answer": 3,
    "explain": "Idempotency means a repeated request with the same key returns the stored original result, so retries are safe and never double-charge.",
    "options": [
     "Charge again, the first attempt may have failed",
     "Return a 500 error",
     "Create a second payment and refund the first",
     "Return the original result without charging again"
    ],
    "q": "A client retries a payment after a network timeout, using the same idempotency key. What should happen?"
   },
   "title": "Capstone: a payments-grade API"
  }
 ],
 "studio": [
  {
   "code": "CREATE TABLE users (id SERIAL PRIMARY KEY,\n  email TEXT UNIQUE NOT NULL);\nCREATE TABLE teams (id SERIAL PRIMARY KEY,\n  name TEXT NOT NULL);\nCREATE TABLE memberships (\n  user_id INT REFERENCES users(id),\n  team_id INT REFERENCES teams(id),\n  role TEXT NOT NULL DEFAULT 'member',\n  PRIMARY KEY (user_id, team_id));\nCREATE TABLE projects (id SERIAL PRIMARY KEY,\n  team_id INT NOT NULL REFERENCES teams(id),\n  name TEXT NOT NULL);",
   "exercise": "Pick a product idea and write its model in a text file: 4 to 6 tables, their fields, and how they relate. For each table, write one sentence on who can see and change its rows.",
   "id": "lesson-1",
   "intro": [
    "Before writing screens, write down the nouns of your product: user, team, project, invoice. These become your database tables and your API resources. For each one, list its fields, who owns it, and how it relates to the others. A clear data model makes every later decision, from permissions to billing, much easier.",
    "Sketch the model on paper or in a doc, then turn it into tables with primary keys, foreign keys, and constraints. Resist adding fields you might need someday. A small model you understand beats a flexible one nobody can reason about, and you can always add a column later with a migration."
   ],
   "minutes": 13,
   "points": [
    "List the core nouns first: they become your tables and API resources",
    "Decide ownership and relationships before writing any UI",
    "Keep the first model small, add fields later with migrations",
    "Write down the main user flows and check the model supports each one"
   ],
   "quiz": {
    "answer": 1,
    "explain": "Ownership and relationships in the data model decide who can see what, what you charge for, and how your API looks, so getting it clear first prevents rework.",
    "options": [
     "Screens cannot be designed without a logo",
     "The data model drives permissions, billing, and API shape",
     "Databases are always the slowest part to build",
     "It lets you skip writing tests"
    ],
    "q": "Why model the product data before building screens?"
   },
   "title": "Model the product first"
  },
  {
   "code": "async function getProject(req, res) {\n  const userId = req.user.id;\n  const projectId = Number(req.params.id);\n  const project = await db.query(\n    `SELECT p.* FROM projects p\n     JOIN memberships m ON m.team_id = p.team_id\n     WHERE p.id = $1 AND m.user_id = $2`,\n    [projectId, userId]\n  );\n  if (!project.rows[0]) {\n    return res.status(404).json({ error: 'not found' });\n  }\n  return res.json(project.rows[0]);\n}",
   "exercise": "Create two users in different teams in your app or a test database. Log in as the first user and request a project belonging to the second team. Confirm you get a 404, then fix any query that leaks it.",
   "id": "lesson-2",
   "intro": [
    "Authentication answers who are you, authorization answers what may you do. In a team product, permissions usually come from membership: a user belongs to a team with a role such as owner, admin, or member, and every request checks that membership before touching team data. Never trust an id from the client without checking the user may access it.",
    "A common beginner bug is the insecure direct object reference: changing a project id in the URL shows another team project because the server only checked that the user was logged in. The fix is a habit: scope every query by the team or user, for example fetching a project where id matches and team_id is one the user belongs to."
   ],
   "minutes": 15,
   "points": [
    "Authentication is identity, authorization is permission: you need both",
    "Store roles on the membership, so one user can be owner in one team and member in another",
    "Scope every database query by team or user to prevent data leaks between customers",
    "Test with two accounts and try to access the other account data on purpose"
   ],
   "quiz": {
    "answer": 3,
    "explain": "This is an authorization bug: being logged in is not enough. Every request must check the user is allowed to access that specific resource.",
    "options": [
     "The password was too weak",
     "The JWT expired too quickly",
     "The database needs an index",
     "The server checked login but not permission for that project"
    ],
    "q": "A logged-in user edits a project id in the URL and sees another team project. What went wrong?"
   },
   "title": "Auth, teams and permissions"
  },
  {
   "code": "import Stripe from 'stripe';\nconst stripe = new Stripe(process.env.STRIPE_SECRET_KEY);\n\nasync function startCheckout(team) {\n  const session = await stripe.checkout.sessions.create({\n    mode: 'subscription',\n    customer: team.stripeCustomerId,\n    line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }],\n    success_url: 'https://example.com/billing/success',\n    cancel_url: 'https://example.com/billing',\n    metadata: { teamId: String(team.id) },\n  });\n  return session.url;\n}",
   "exercise": "Create a free Stripe account in test mode, add a product with a monthly price, and use the test card 4242 4242 4242 4242 at checkout. Confirm the session completes in the Stripe dashboard.",
   "id": "lesson-3",
   "intro": [
    "Stripe handles the hard parts of payments: card collection, fraud checks, and recurring subscriptions. Your job is to create a checkout session, send the user to Stripe hosted page, and listen for webhook events to learn what actually happened. Never handle raw card numbers yourself, and never trust the browser redirect as proof of payment.",
    "Webhooks are the source of truth. When Stripe sends checkout.session.completed or invoice.paid, verify the signature, update the team plan in your database, and respond quickly with a 200. Stripe retries webhooks, so handle the same event twice safely by recording processed event ids."
   ],
   "minutes": 15,
   "points": [
    "Use Stripe Checkout so card details never touch your server",
    "Treat webhooks, not browser redirects, as proof of payment",
    "Verify webhook signatures and handle duplicate events safely",
    "Store the Stripe customer id on your team or user record"
   ],
   "quiz": {
    "answer": 0,
    "explain": "Redirects and URLs can be faked or lost. A signature-verified webhook from Stripe is the trustworthy signal that payment succeeded.",
    "options": [
     "A verified Stripe webhook event",
     "The success page visit itself",
     "The user email address",
     "A query parameter in the success URL"
    ],
    "q": "A user returns to your success page after Stripe Checkout. What should you rely on to upgrade their plan?"
   },
   "title": "Billing with Stripe"
  },
  {
   "code": "# Launch week checklist, run from your terminal\ncurl -s https://example.com/health\ncurl -s -o /dev/null -w '%{http_code}\\n' https://example.com/\n# Confirm the latest deploy and recent errors\n# vercel ls\n# Check database backups exist\n# pg_dump --schema-only \"$DATABASE_URL\" > schema-backup.sql\n# Smoke test the core flow by hand:\n# 1. Sign up with a fresh email\n# 2. Create a team and a project\n# 3. Upgrade with a Stripe test card\n# 4. Confirm the plan changed in the database",
   "exercise": "Write your own launch checklist with at least 8 items covering core flows, monitoring, backups, and support. Run through it against your project and check off each item with evidence, such as a screenshot or command output.",
   "id": "lesson-4",
   "intro": [
    "Launch week is about reducing risk, not adding features. Freeze the feature list, run through your core flows as a brand new user, and fix anything that blocks signup, the main action of your product, or payment. Set up error tracking and uptime checks before you announce, so you hear about problems from your tools instead of your users.",
    "Prepare the boring essentials: a landing page that says clearly who it is for, a support email you actually read, backups you have tested restoring, and a short rollback plan if a deploy goes wrong. Ship to a small group first, watch the logs and feedback, then open the doors wider."
   ],
   "minutes": 16,
   "points": [
    "Freeze features and polish the core flows: signup, main action, payment",
    "Set up error tracking, uptime checks, and tested backups before announcing",
    "Launch to a small group first and watch logs and feedback closely",
    "Have a rollback plan and a support channel ready before you need them"
   ],
   "quiz": {
    "answer": 2,
    "explain": "Launch risk comes from broken core flows and blind spots, not missing extras. Verifying signup, payment, monitoring, and backups, then rolling out gradually, protects your first users.",
    "options": [
     "Adding one more big feature",
     "Rewriting the app in a new framework",
     "Testing core flows, monitoring, and backups, then shipping to a small group",
     "Hiding the product until it is perfect"
    ],
    "q": "What is the best use of the final days before launch?"
   },
   "title": "Capstone: launch week"
  }
 ],
 "saas": [
  {
   "id": "lesson-1",
   "title": "The weekend MVP",
   "minutes": 14,
   "intro": [
    "A minimum viable product, or MVP, is the smallest version of your idea that lets a real person get real value. For a weekend build, pick one user, one painful problem, and one core action. If you are building a tool for freelancers to chase late invoices, the core action is sending a polite reminder email. Accounts, dashboards, settings, and reports can wait until someone proves they want the reminder.",
    "Work in thin slices and deploy early, even if the first version is ugly. A live link you can share on Saturday teaches you more than a perfect app nobody can open on Monday. Write down what you are deliberately not building, set a time box for each piece, and end the weekend by asking three target users to try it while you watch quietly and take notes."
   ],
   "points": [
    "One user, one problem, one core action: cut everything that does not serve that action.",
    "Deploy a live link in the first few hours, then improve it in small steps.",
    "Use boring, familiar tools so your time goes into the product, not setup.",
    "Watch real users try it. Their confusion is your roadmap for version two."
   ],
   "code": "// A tiny MVP: collect emails for invoice reminders\nconst express = require('express');\nconst app = express();\napp.use(express.json());\nconst reminders = [];\napp.post('/reminders', (req, res) => {\n  const { clientEmail, amount } = req.body;\n  if (!clientEmail || !amount) {\n    return res.status(400).json({ error: 'email and amount required' });\n  }\n  reminders.push({ clientEmail, amount, sent: false });\n  res.status(201).json({ ok: true, total: reminders.length });\n});\napp.listen(3000, () => console.log('MVP live on port 3000'));",
   "exercise": "Pick one idea and write three lists: must have, nice to have, and not now. Build only the must have list as a single page with one working form, deploy it somewhere public, and send the link to two people who match your target user. Note the first thing each person asks or gets stuck on.",
   "quiz": {
    "q": "What is the best scope for a weekend MVP?",
    "options": [
     "Every feature competitors have, so users do not feel anything is missing",
     "One core action that solves one clear problem for one type of user",
     "A polished design with placeholder data and no working features",
     "Accounts, billing, and admin tools before the core feature"
    ],
    "answer": 1,
    "explain": "An MVP tests whether the core value matters to anyone. One working action for one audience gives you that answer fast, while extra features only delay the feedback."
   }
  },
  {
   "id": "lesson-2",
   "title": "Realtime features",
   "minutes": 15,
   "intro": [
    "Realtime means users see updates without refreshing the page: a new chat message appears, a teammate's cursor moves, or a dashboard number ticks up. The common tool is a WebSocket, a connection that stays open so the server can push messages the moment they happen. For slower updates, like a report that changes every minute, simple polling (asking the server every few seconds) is often cheaper and easier to debug.",
    "The hard parts are not sending messages, they are handling disconnects, ordering, and who is allowed to see what. Always check permissions on the server before joining a user to a room or channel, show a clear reconnecting state instead of silently freezing, and decide what happens when two people edit the same thing at once. Optimistic updates, where the screen updates before the server confirms, feel fast but need a plan to undo if the server says no."
   ],
   "points": [
    "WebSockets push updates instantly; polling is simpler when a few seconds of delay is fine.",
    "Check permissions on the server for every room, channel, and message.",
    "Handle disconnects and reconnects visibly, and resync missed data on reconnect.",
    "Optimistic updates feel fast, but you must roll back cleanly when the server rejects a change."
   ],
   "code": "// Server: broadcast chat messages to everyone in a room\nconst { WebSocketServer } = require('ws');\nconst wss = new WebSocketServer({ port: 8080 });\nconst rooms = new Map();\nwss.on('connection', (socket, req) => {\n  const room = new URL(req.url, 'http://x').searchParams.get('room');\n  if (!rooms.has(room)) rooms.set(room, new Set());\n  rooms.get(room).add(socket);\n  socket.on('message', (data) => {\n    for (const peer of rooms.get(room)) {\n      if (peer.readyState === 1) peer.send(data.toString());\n    }\n  });\n  socket.on('close', () => rooms.get(room).delete(socket));\n});",
   "exercise": "Build a tiny chat page with two browser windows open side by side. Send messages and confirm they appear in both without refreshing. Then turn off your wifi for ten seconds, send a message, reconnect, and write down what your app did and what it should do instead.",
   "quiz": {
    "q": "A report updates once a minute and a 30 second delay is acceptable. What is the simplest good choice?",
    "options": [
     "Polling the server on a timer",
     "A WebSocket connection for every visitor",
     "Asking users to refresh the page manually",
     "Sending an email whenever the report changes"
    ],
    "answer": 0,
    "explain": "Polling matches the update speed, needs no persistent connections, and is easy to cache and debug. WebSockets earn their complexity when delays of even a second feel broken, like chat or live collaboration."
   }
  },
  {
   "id": "lesson-3",
   "title": "Pricing pages that convert",
   "minutes": 13,
   "intro": [
    "A pricing page has one job: help a visitor pick a plan with confidence. Most SaaS pages use two or three tiers, name them by who they are for (Starter, Team, Business), and highlight the plan most people should choose. Show the price clearly, say whether it is per user or flat, and list the few differences that actually matter instead of a wall of checkmarks.",
    "Reduce risk and friction at the moment of decision. A free trial or a clear refund policy answers the fear of wasting money, and a short FAQ under the plans handles questions about cancellation and billing. Then measure: track how many pricing page visitors start checkout, and change one thing at a time, such as the highlighted plan or the trial length, so you know what caused any change."
   ],
   "points": [
    "Two or three tiers, named for the customer, with one plan clearly highlighted.",
    "State the price, billing period, and per-user or flat pricing with no surprises.",
    "Lower risk with a trial or refund policy, and answer billing questions on the page.",
    "Measure visitor to checkout conversion and test one change at a time."
   ],
   "code": "const plans = [\n  { name: 'Starter', monthly: 9, seats: 1, popular: false },\n  { name: 'Team', monthly: 29, seats: 5, popular: true },\n  { name: 'Business', monthly: 79, seats: 25, popular: false },\n];\nfunction priceFor(plan, yearly) {\n  // Yearly billing: two months free, shown as a monthly price\n  return yearly ? Math.round(plan.monthly * 10 / 12) : plan.monthly;\n}\nfor (const plan of plans) {\n  const badge = plan.popular ? ' (most popular)' : '';\n  console.log(plan.name + badge + ': $' + priceFor(plan, true) + '/mo billed yearly');\n}",
   "exercise": "Draft a pricing page for an imaginary tool with three tiers. Write the plan names, prices, and three feature bullets each, plus a four question FAQ. Show it to a friend for ten seconds, hide it, and ask which plan they would pick and why. Revise anything they misunderstood.",
   "quiz": {
    "q": "Why highlight one plan as most popular on a pricing page?",
    "options": [
     "It lets you hide the prices of the other plans",
     "It is required by payment providers",
     "It reduces decision effort by giving unsure visitors a sensible default",
     "It makes the cheapest plan look free"
    ],
    "answer": 2,
    "explain": "Most visitors do not want to compare every feature. A highlighted default, usually the middle tier, gives them a confident starting point while still letting smaller or larger customers choose differently."
   }
  },
  {
   "id": "lesson-4",
   "title": "Capstone: first paying customer",
   "minutes": 18,
   "intro": [
    "Your capstone is to take a small SaaS from idea to one real paying customer, or as close as honest effort gets you. That means a live product with the core action working, a pricing page, a real checkout, basic onboarding, and a way for users to contact you. Use a payment provider like Stripe so you never handle card numbers yourself, and test the full flow with a test card before launch.",
    "Getting that first customer is mostly direct, unglamorous outreach: talk to people with the problem, offer to set them up personally, and fix what blocks them. Track a simple funnel (visited, signed up, did the core action, paid) so you can see where people drop off. One paying stranger who renews teaches you more than a hundred polite compliments, and their feedback decides what you build next."
   ],
   "points": [
    "Ship the full loop: landing page, signup, core action, checkout, and support contact.",
    "Use a payment provider and test checkout end to end before inviting anyone.",
    "Recruit first users personally and onboard them by hand.",
    "Track visited, signed up, activated, and paid so drop-off points are visible."
   ],
   "code": "// Track a simple funnel to find where users drop off\nconst events = [];\nfunction track(userId, step) {\n  events.push({ userId, step, at: new Date().toISOString() });\n}\ntrack('u1', 'visited');\ntrack('u1', 'signed_up');\ntrack('u1', 'core_action');\ntrack('u1', 'paid');\ntrack('u2', 'visited');\ntrack('u2', 'signed_up');\nconst steps = ['visited', 'signed_up', 'core_action', 'paid'];\nfor (const step of steps) {\n  const users = new Set(events.filter(e => e.step === step).map(e => e.userId));\n  console.log(step + ': ' + users.size + ' users');\n}",
   "exercise": "Assemble your capstone checklist and work through it: deploy the product, connect test-mode checkout, write a one paragraph landing page, and list ten specific people or communities with the problem. Message five of them with a short, honest pitch and an offer to help them set up. Record every reply and every drop-off point.",
   "quiz": {
    "q": "Your funnel shows 100 visits, 40 signups, 5 core actions, and 1 payment. Where is the biggest problem?",
    "options": [
     "The pricing page, because only 1 person paid",
     "Traffic, because 100 visits is too few to learn anything",
     "Checkout, because payments are always the hardest step",
     "Activation, because most signups never reach the core action"
    ],
    "answer": 3,
    "explain": "The steepest drop is between signup (40) and core action (5), so onboarding or first-use confusion is blocking value. Fixing activation helps every later step, including payment."
   }
  }
 ],
 "ai-eng": [
  {
   "id": "lesson-1",
   "title": "Prompting as engineering",
   "minutes": 14,
   "intro": [
    "Prompting is engineering when you treat a prompt like code: versioned, tested, and measured. A good prompt states the task, the context the model may use, the output format, and a few examples of correct answers. Vague instructions like 'be helpful' produce vague results, while a clear format, such as 'reply with a one sentence summary, then three bullet points', is something you can actually check.",
    "Models can still be wrong, invent facts, or follow instructions hidden in user input, so never trust output blindly. Build a small evaluation set of representative inputs with expected results, run it every time you change the prompt or model, and compare scores before shipping. Keep prompts in your codebase with the same review process as other code, and log inputs and outputs (with privacy care) so failures are debuggable instead of mysterious."
   ],
   "points": [
    "Specify task, context, output format, and examples. Vague prompts give uncheckable output.",
    "Keep an evaluation set and rerun it on every prompt or model change.",
    "Version prompts like code and review changes before they ship.",
    "Expect occasional wrong or invented output. Validate format and facts in code where you can."
   ],
   "code": "# Build prompts from a template and test them like code\nTEMPLATE = \"Classify this ticket as billing, bug, or other.\\nTicket: {ticket}\\nLabel:\"\n\ndef build_prompt(ticket):\n    return TEMPLATE.format(ticket=ticket.strip())\n\n# A tiny evaluation set: input and expected label\nEVAL_CASES = [\n    (\"I was charged twice\", \"billing\"),\n    (\"The app crashes on login\", \"bug\"),\n    (\"Do you offer student discounts?\", \"other\"),\n]\nfor ticket, expected in EVAL_CASES:\n    print(expected, \"<-\", build_prompt(ticket).splitlines()[1])",
   "exercise": "Pick a small task, such as classifying messages or summarizing notes. Write a prompt template with a strict output format and three examples. Create ten test inputs with expected outputs, run them through a model of your choice, score the results, then change one thing in the prompt and score again. Keep the version that wins.",
   "quiz": {
    "q": "You improved a prompt and the one example you tried looks better. What should you do before shipping it?",
    "options": [
     "Ship it, because a better example means a better prompt",
     "Make the prompt longer so the model tries harder",
     "Run your evaluation set and compare scores with the old prompt",
     "Raise the temperature so answers are more creative"
    ],
    "answer": 2,
    "explain": "One example can improve by luck while others get worse. An evaluation set gives you a repeatable score, so prompt changes are decisions based on evidence, not vibes."
   }
  },
  {
   "id": "lesson-2",
   "title": "RAG over your own documents",
   "minutes": 16,
   "intro": [
    "Retrieval-augmented generation, or RAG, answers questions using your own documents instead of only what a model memorized in training. The pipeline is: split documents into chunks, convert each chunk into an embedding (a list of numbers capturing meaning), store those vectors, and at question time retrieve the chunks most similar to the question and pass them to the model as context. The model then answers from that context, ideally with citations back to the source chunks.",
    "RAG reduces made-up answers but does not eliminate them. If retrieval fetches the wrong chunks, the answer will be wrong or incomplete, and stale documents produce confidently outdated replies. Evaluate the two halves separately: check whether the right chunks are retrieved for sample questions, and whether answers stay faithful to those chunks. When the documents do not contain an answer, the system should say so instead of guessing."
   ],
   "points": [
    "Pipeline: chunk documents, embed chunks, retrieve the closest matches, answer with citations.",
    "Chunk size matters: too big dilutes relevance, too small loses context.",
    "Evaluate retrieval and answer faithfulness separately with sample questions.",
    "Teach the system to say 'not in the documents' rather than invent an answer."
   ],
   "code": "import math\n\ndef cosine(a, b):\n    dot = sum(x * y for x, y in zip(a, b))\n    norm = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))\n    return dot / norm if norm else 0.0\n\n# In a real system these vectors come from an embedding model\nchunks = [\n    (\"Refunds are issued within 30 days.\", [0.9, 0.1, 0.0]),\n    (\"Our office is open on weekdays.\", [0.0, 0.2, 0.9]),\n]\nquestion_vec = [0.85, 0.15, 0.05]  # embedding of 'How do refunds work?'\nranked = sorted(chunks, key=lambda c: cosine(question_vec, c[1]), reverse=True)\nprint(\"Best chunk:\", ranked[0][0])",
   "exercise": "Take five short documents you know well, such as help pages or your own notes. Split them into chunks of a few sentences, write ten questions with known answers, and use an embedding library or a simple keyword search to retrieve chunks for each. Score how often the correct chunk appears in the top three results.",
   "quiz": {
    "q": "Your RAG system gives a wrong answer, and the retrieved chunks do not mention the topic at all. What is the most likely fix?",
    "options": [
     "Use a bigger model with a longer prompt",
     "Improve retrieval: chunking, embeddings, or document coverage",
     "Tell the model to answer more confidently",
     "Remove citations so answers read more smoothly"
    ],
    "answer": 1,
    "explain": "If the right information never reaches the model, no prompt can save the answer. Fixing chunking, embeddings, or missing documents addresses the root cause, and the system should also admit when retrieval finds nothing relevant."
   }
  },
  {
   "id": "lesson-3",
   "title": "Agents with tools and guardrails",
   "minutes": 16,
   "intro": [
    "An agent is a loop: the model reads a goal, chooses a tool such as searching a database or calling an API, sees the result, and decides the next step until it finishes or hits a limit. Tools are defined with clear names, descriptions, and typed inputs, and your code, not the model, actually executes them. That separation is your main safety lever, because your code can validate every call before anything happens.",
    "Guardrails keep that loop useful instead of risky. Limit the number of steps, allowlist which tools exist for each task, require human approval for actions that spend money, send messages, or delete data, and log every tool call for later review. Agents can loop forever, misuse a tool, or be manipulated by malicious text in tool results, so design for failure: timeouts, budgets, and a safe fallback answer when limits are hit."
   ],
   "points": [
    "Your code executes tools; the model only proposes calls that you validate first.",
    "Allowlist tools per task and give each tool a narrow, typed interface.",
    "Require human approval for irreversible or costly actions.",
    "Cap steps, time, and cost, and log every call so failures can be audited."
   ],
   "code": "# A guarded tool dispatcher: the model proposes, code decides\nALLOWED_TOOLS = {\"search_docs\", \"get_order_status\"}\nAPPROVAL_REQUIRED = {\"send_email\", \"refund_payment\"}\n\ndef run_tool(name, args, approved=False):\n    if name in APPROVAL_REQUIRED and not approved:\n        return {\"status\": \"needs_approval\", \"tool\": name}\n    if name not in ALLOWED_TOOLS:\n        return {\"status\": \"blocked\", \"reason\": \"tool not allowed\"}\n    if name == \"get_order_status\":\n        return {\"status\": \"ok\", \"order\": args[\"order_id\"], \"state\": \"shipped\"}\n    return {\"status\": \"ok\", \"results\": []}\n\nprint(run_tool(\"refund_payment\", {\"amount\": 20}))\nprint(run_tool(\"get_order_status\", {\"order_id\": \"A123\"}))",
   "exercise": "Design an agent for one narrow job, such as answering order questions. List its tools with their inputs, mark which need human approval, and set a step limit. Then write three tricky test requests, including one that tries to get the agent to do something outside its job, and check that your guardrails block or escalate them.",
   "quiz": {
    "q": "Why should your code, not the model, execute tool calls?",
    "options": [
     "Models are too slow to call APIs directly",
     "It makes the agent's answers sound more confident",
     "It removes the need for evaluation",
     "Your code can validate, allowlist, and require approval before anything happens"
    ],
    "answer": 3,
    "explain": "The model proposes actions, but deterministic code enforces the rules: checking inputs, blocking disallowed tools, and pausing for human approval on risky steps. That boundary is what makes agents safe enough to deploy."
   }
  },
  {
   "id": "lesson-4",
   "title": "Capstone: a support copilot",
   "minutes": 18,
   "intro": [
    "Your capstone is a support copilot: a system that helps a human agent answer tickets faster, not a bot that replaces them. It retrieves relevant help articles, drafts a reply with citations, suggests a category and priority, and leaves sending to the human. This human-in-the-loop design is deliberate, because support answers affect money, accounts, and trust, and a fluent draft can still be wrong.",
    "Measure it like a product. Track draft acceptance rate (how often agents send the draft with minor edits), time to first reply, and a quality sample reviewed by a person each week. Build an evaluation set from past tickets, including angry, ambiguous, and out-of-scope cases, and make sure the copilot escalates instead of guessing when retrieval is weak or the request involves refunds, security, or legal issues."
   ],
   "points": [
    "Draft with citations and let a human review and send. Do not auto-send by default.",
    "Escalate refunds, security, legal, and low-confidence cases to a person.",
    "Measure draft acceptance, reply time, and sampled answer quality.",
    "Evaluate on past tickets, including hard and out-of-scope cases, before launch."
   ],
   "code": "# Copilot pipeline: retrieve, draft, and decide whether to escalate\nSENSITIVE = [\"refund\", \"password\", \"legal\", \"cancel my account\"]\n\ndef copilot(ticket, retrieved_chunks):\n    text = ticket.lower()\n    if any(word in text for word in SENSITIVE):\n        return {\"action\": \"escalate\", \"reason\": \"sensitive topic\"}\n    if not retrieved_chunks:\n        return {\"action\": \"escalate\", \"reason\": \"no relevant documents\"}\n    draft = \"Thanks for writing. \" + retrieved_chunks[0]\n    return {\"action\": \"draft_for_review\", \"draft\": draft,\n            \"sources\": len(retrieved_chunks)}\n\nprint(copilot(\"How do I export my data?\", [\"Go to Settings, then Export.\"]))\nprint(copilot(\"I need a refund today\", [\"Refunds take 30 days.\"]))",
   "exercise": "Build a small copilot over ten help articles you write yourself. For fifteen sample tickets, generate a cited draft or an escalation, then grade each draft as sendable, editable, or wrong. Report your acceptance rate and list the three failure patterns you would fix first, with one concrete fix for each.",
   "quiz": {
    "q": "What is the best headline metric for a support copilot?",
    "options": [
     "Draft acceptance rate combined with sampled answer quality",
     "How many tickets the bot closes with no human involved",
     "Average draft length in words",
     "How confident the model sounds in its replies"
    ],
    "answer": 0,
    "explain": "Acceptance rate shows whether drafts actually help agents, and quality sampling catches fluent but wrong answers. Chasing fully automated closures rewards risky behavior on tickets that need a person."
   }
  }
 ],
 "data": [
  {
   "id": "lesson-1",
   "title": "SQL beyond SELECT",
   "minutes": 15,
   "intro": [
    "Basic SELECT and WHERE get rows out of one table, but real questions span tables and time. JOINs combine related tables, such as orders with the customers who placed them, and GROUP BY with aggregates like COUNT and SUM rolls rows up into totals per customer, per day, or per product. A common table expression, written with WITH, lets you build a query in named steps that other people can read and debug.",
    "Window functions are the next level: they compute values across related rows without collapsing them. ROW_NUMBER can rank each customer's orders by date, and SUM OVER can show a running total. Learn to think about the grain of your result, meaning what one row represents, before writing the query. Most SQL bugs are really grain bugs, like counting an order three times because a join matched three line items."
   ],
   "points": [
    "JOINs combine tables; always check whether a join multiplies your rows.",
    "GROUP BY plus aggregates answer per-customer, per-day, and per-product questions.",
    "WITH clauses break complex queries into readable, testable steps.",
    "Window functions rank and accumulate within groups without collapsing rows."
   ],
   "code": "-- Revenue per customer, with each customer's rank\nWITH customer_revenue AS (\n  SELECT c.id, c.name, SUM(o.amount) AS revenue\n  FROM customers c\n  JOIN orders o ON o.customer_id = c.id\n  WHERE o.status = 'paid'\n  GROUP BY c.id, c.name\n)\nSELECT name,\n       revenue,\n       RANK() OVER (ORDER BY revenue DESC) AS revenue_rank\nFROM customer_revenue\nORDER BY revenue DESC\nLIMIT 10;",
   "exercise": "Using any sample database or a spreadsheet exported to SQLite, write three queries: total orders per month, the top five customers by revenue, and each customer's most recent order date using a window function or a grouped subquery. For each result, state in one sentence what one row represents.",
   "quiz": {
    "q": "You join orders to order_items and your SUM of order totals triples. What most likely happened?",
    "options": [
     "The database rounded the amounts",
     "SUM only works on one table at a time",
     "The join matched multiple items per order, duplicating each order row",
     "You forgot to sort the results"
    ],
    "answer": 2,
    "explain": "A one-to-many join repeats the order row once per item, so summing the order total counts it once per item. Fix it by aggregating items first or summing at the item grain instead."
   }
  },
  {
   "id": "lesson-2",
   "title": "Pipelines that heal themselves",
   "minutes": 15,
   "intro": [
    "A data pipeline moves data from a source to somewhere useful on a schedule, and it will eventually fail: an API times out, a file arrives late, or a column changes type. Self-healing design assumes failure. Retries with backoff handle brief outages, idempotent steps can safely run twice without duplicating data, and checkpoints let a restarted run resume instead of starting over or corrupting yesterday's output.",
    "Healing also means noticing bad data, not just crashes. Add checks for row counts, null rates, and value ranges, and quarantine data that fails instead of silently publishing it. Alert a human when retries are exhausted, with the failing step and a link to logs. Finally, make backfills easy: reprocessing last Tuesday should be a normal operation, not a heroic all-night effort."
   ],
   "points": [
    "Retries with backoff absorb brief failures; alert a human when they run out.",
    "Idempotent steps produce the same result when rerun, so recovery is safe.",
    "Validate row counts, nulls, and ranges, and quarantine bad data.",
    "Design for backfills so reprocessing a past day is routine."
   ],
   "code": "import time\n\ndef run_with_retries(step, attempts=3):\n    for attempt in range(1, attempts + 1):\n        try:\n            return step()\n        except Exception as error:\n            print(f\"Attempt {attempt} failed: {error}\")\n            if attempt == attempts:\n                raise\n            time.sleep(2 ** attempt)  # backoff: 2s, then 4s\ndef load_day(rows):  # idempotent: replacing the day is safe to rerun\n    assert rows, \"No rows received, refusing to publish empty data\"\n    return f\"Loaded {len(rows)} rows\"\n\nprint(run_with_retries(lambda: load_day([{\"id\": 1}, {\"id\": 2}])))",
   "exercise": "Write a small script that loads a CSV, validates row count and required columns, and writes a cleaned copy. Run it twice and confirm the output does not duplicate. Then feed it a file with a missing column and an empty file, and make each failure produce a clear message instead of a silent bad output.",
   "quiz": {
    "q": "What does it mean for a pipeline step to be idempotent?",
    "options": [
     "It runs faster every time it executes",
     "Running it twice produces the same result as running it once",
     "It never fails, so retries are unnecessary",
     "It processes data in random order"
    ],
    "answer": 1,
    "explain": "Idempotency makes retries and backfills safe: rerunning a step replaces or deduplicates its output instead of doubling it. That property is the foundation of pipelines that recover without manual cleanup."
   }
  },
  {
   "id": "lesson-3",
   "title": "Serve a model like a product",
   "minutes": 16,
   "intro": [
    "A model in a notebook helps nobody until other software can call it reliably. Serving means wrapping the model in an API with a clear input and output contract, validating inputs before prediction, and returning errors that callers can act on. Version your model and your API, log which version produced each prediction, and keep the previous version ready to roll back to when a release misbehaves.",
    "Treat latency and quality as product metrics. Track response time, error rate, and the distribution of inputs and predictions, because data drift (the real world slowly changing) can degrade a model that nobody touched. Set a fallback, such as a simple rule or a cached answer, for when the model is slow or down. A slightly less accurate model that is fast, monitored, and predictable usually beats a brilliant one that fails silently."
   ],
   "points": [
    "Define a strict input and output contract and validate every request.",
    "Version models, log the version per prediction, and keep rollback ready.",
    "Monitor latency, errors, and input and prediction drift, not just accuracy.",
    "Provide a simple fallback so callers still get an answer when the model fails."
   ],
   "code": "# A minimal prediction service core, framework aside\nMODEL_VERSION = \"churn-v3\"\n\ndef predict(features):\n    required = [\"logins_30d\", \"support_tickets\", \"days_since_last_use\"]\n    missing = [name for name in required if name not in features]\n    if missing:\n        return {\"error\": \"missing features\", \"missing\": missing}, 400\n    score = 0.05 * features[\"support_tickets\"]\n    score += 0.02 * features[\"days_since_last_use\"]\n    score -= 0.03 * features[\"logins_30d\"]\n    probability = max(0.0, min(1.0, score))\n    return {\"churn_probability\": round(probability, 3),\n            \"model_version\": MODEL_VERSION}, 200\n\nprint(predict({\"logins_30d\": 2, \"support_tickets\": 3, \"days_since_last_use\": 20}))",
   "exercise": "Wrap any simple model or scoring rule in a small web API using a framework you know. Add input validation with clear error messages, include the model version in every response, and time 100 requests. Then send malformed inputs on purpose and confirm the API rejects them without crashing.",
   "quiz": {
    "q": "Your deployed model's accuracy slowly drops over two months with no code changes. What is the likely cause?",
    "options": [
     "The API needs a new version number",
     "Predictions expire after 30 days",
     "The model file is too large",
     "Data drift: real inputs have shifted away from the training data"
    ],
    "answer": 3,
    "explain": "When user behavior, seasonality, or upstream systems change, live data no longer matches training data and quality decays. Monitoring input and prediction distributions catches drift early so you can retrain."
   }
  },
  {
   "id": "lesson-4",
   "title": "Capstone: a churn early-warning system",
   "minutes": 18,
   "intro": [
    "Your capstone predicts which customers are likely to cancel soon, early enough for someone to help them. Start by defining churn precisely, for example no login and no payment for 30 days, and build features only from data available before that window. Using information from after the prediction date is leakage, and it makes offline scores look great while the real system fails, because that data will not exist when you actually predict.",
    "Evaluate with the business action in mind. Precision tells you how many flagged customers truly churn, recall tells you how many churners you caught, and the right balance depends on the cost of outreach versus a lost customer. Ship a weekly scored list with the top reasons per customer, measure whether outreach changed outcomes, and retrain on fresh data on a schedule. A model nobody acts on is just an expensive report."
   ],
   "points": [
    "Define churn with a clear time window and build features from before it.",
    "Avoid leakage: never train on data that would not exist at prediction time.",
    "Choose the alert threshold using precision, recall, and outreach cost.",
    "Deliver scores with reasons, measure the intervention, and retrain regularly."
   ],
   "code": "# Train a first churn model with a clean train/test split\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import classification_report\n\n# Features use only data from before the churn window\nfeature_cols = [\"logins_30d\", \"support_tickets\", \"days_since_last_use\"]\nX = df[feature_cols]\ny = df[\"churned_next_30d\"]\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.25, random_state=42, stratify=y)\nmodel = RandomForestClassifier(n_estimators=200, random_state=42)\nmodel.fit(X_train, y_train)\npredictions = model.predict(X_test)\nprint(classification_report(y_test, predictions))",
   "exercise": "Using a public churn dataset or synthetic data you generate, define the churn label and a feature list with no leakage. Train a baseline model, report precision and recall at two different thresholds, and write a one paragraph recommendation: which threshold you would ship, who acts on the list, and how you would tell whether it worked.",
   "quiz": {
    "q": "A feature called 'days since cancellation' makes your churn model 99 percent accurate offline. What is wrong?",
    "options": [
     "It is leakage: that data does not exist before a customer churns",
     "The model needs more trees to use the feature properly",
     "Accuracy should never be reported for churn models",
     "The feature name is too long for most libraries"
    ],
    "answer": 0,
    "explain": "Days since cancellation is only known after the event you are predicting, so the model is reading the answer. In production that feature would be empty for current customers and performance would collapse."
   }
  }
 ]
};

export const TOTAL_LESSONS = TRACKS.reduce((n, t) => n + t.lessonIds.length, 0);

export function lessonIds(trackId) {
  const track = TRACKS.find((t) => t.id === trackId);
  return track ? track.lessonIds : [];
}

export function lessonCount(trackId) {
  return lessonIds(trackId).length;
}

export function isLesson(trackId, lessonId) {
  return lessonIds(trackId).includes(lessonId);
}
