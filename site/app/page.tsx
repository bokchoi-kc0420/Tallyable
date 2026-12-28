const APP_URL = "https://app.tallyable.app";
const DEMO_URL = `${APP_URL}/sample`;
const PRIVACY_URL = `${APP_URL}/privacy`;
const REPO_URL = "https://github.com/bokchoi-kc0420/Tallyable";
const CONTACT = "kevchoi@ucdavis.edu";
const EMAIL = `mailto:${CONTACT}`;
// Same invite email as INVITE_HREF in web/lib/format.ts (a separate app): change both.
const INVITE_BODY = ["Name:", "Club and school:", "Google email you will sign in with:", "Next event date:"].join("\r\n");
const INVITE = `${EMAIL}?subject=${encodeURIComponent("Tallyable invite")}&body=${encodeURIComponent(INVITE_BODY)}`;

// Outline icons, 24 px grid, same set as the app.
const ICONS = {
  event: "M4 7h16v13H4zM4 11h16M9 4v5M15 4v5",
  receipts: "M6 3h12v18l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3zM9 8h6M9 12h6M9 16h3",
  check: "M4 12.5l5 5L20 6.5",
  totals: "M5 19V11M12 19V5M19 19v-6",
  export: "M4 5h16v14H4zM4 10h16M10 10v9",
  pay: "M3 7h18v10H3zM3 11h18M7 15h3",
  chevron: "M6 9l6 6 6-6",
};

function Icon({ name, size = 24, color = "#2C5F8F", width = 1.6 }: { name: keyof typeof ICONS; size?: number; color?: string; width?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" rx="22" fill="#2C5F8F" />
      <path
        transform="translate(20 25) scale(0.0927) translate(-60 -290)"
        fill="#fff"
        fillRule="evenodd"
        d="M60 290H707V437H535V827H518L455 777L386 827L318 777L255 827H237V437H60ZM280 494H495V536H280ZM280 568H410V609H280Z"
      />
    </svg>
  );
}

const CHECKS = [
  ["Catches math errors", "before you submit"],
  ["Flags duplicate receipts", "so nothing gets counted twice"],
  ["Google Sheets or Excel", "sent in one click"],
];

const PHASES = [
  { img: "/img/receipt.jpg", w: 800, h: 1067, alt: "Photo of a Corner Market receipt", kicker: "Snap", title: "Snap the receipts", tags: [["event", "Event"], ["receipts", "Receipts"]] },
  { img: "/img/step-check.webp", w: 1080, h: 700, alt: "Check screen with the receipt lines and a wrong amount in red", kicker: "Check", title: "Fix what's flagged", tags: [["check", "Check"], ["totals", "Totals"]] },
  { img: "/img/step-paybacks.webp", w: 1000, h: 648, alt: "Reimbursements screen with what Maya and Jamie are owed", kicker: "Close out", title: "Send and pay back", tags: [["export", "Export"], ["pay", "Reimbursements"]] },
] as const;

const BEFORE_AFTER = [
  ["Typing every line by hand", "Receipts read for you"],
  ["Math errors found late", "Math checked on every receipt"],
  ["Tracking who paid for what in your head", "Who is owed, per person"],
  ["Bloated accounting software meant for corporations", "Free, Google sign-in"],
];

const FAQ = [
  ["Does the AI change my books?", "Never - it just reads your receipts and drafts the rows. Nothing hits your books until you approve it, and plain code checks the math, payers, and duplicates."],
  ["Does it work at my school?", "Yes - it works for both semester and quarter schedules, and funder rules are optional."],
  ["Where does my data live?", "Your club, events, and receipt photos are saved on Tallyable's servers, and the photos are sent to Anthropic's Claude to be read. When you export, the rows go to your own Google Sheet or an Excel file."],
  ["What happens when I hand off to the next treasurer?", "Just share the Google Sheet or Excel file - all your past events stay saved in the app if they ever need to look back."],
  ["What does it cost?", "It's free. Right now it's invite-only while I test it with a few clubs, though anyone can try the demo."],
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Tallyable",
      url: "https://tallyable.app",
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      description: "Reads club receipts, checks the math, flags duplicates, and shows who is owed.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

const SECTION_LINKS = (
  <>
    <a className="link" href="#how">How it works</a>
    <a className="link" href="#faq">FAQ</a>
  </>
);

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <a className="btn btn-p skip" href="#top">Skip to content</a>
      <nav aria-label="Main">
        <div className="w">
          <a className="brand" href="#top"><Logo />Tallyable</a>
          <div className="links">{SECTION_LINKS}</div>
          <div className="grow" />
          <a className="signin" href={APP_URL}>Sign in</a>
          <a className="btn btn-p" href={DEMO_URL}>Try the demo</a>
          {/* Phones show the section links last, so they come last for the keyboard too. CSS shows one set at a time. */}
          <div className="links-phone">{SECTION_LINKS}</div>
        </div>
      </nav>

      <main id="top" tabIndex={-1}>
        <div className="hero">
          <div className="w">
            <div className="eyebrow">For college club treasurers</div>
            <h1>Club receipts, straight to your Sheet.</h1>
            <p className="lead">Checks every receipt and shows who is owed.</p>
            <div className="ctas">
              <a className="btn btn-p" href={DEMO_URL}>Try the demo</a>
              <a className="btn btn-s" href="#how">See how it works</a>
            </div>
            <p className="fine">Free for college clubs. Invite-only for now, because AI receipt reading costs money. The demo needs no account.</p>
            <div className="shot">
              <div className="bar"><i /><i /><i /></div>
              <img src="/img/hero.webp" fetchPriority="high" width={1440} height={830} alt="Tallyable Check screen: a Corner Market receipt is $1.00 short and the wrong line is marked" />
            </div>
          </div>
        </div>

        <div className="checks">
          <div className="w">
            {CHECKS.map(([title, label]) => (
              <div className="ck" key={title}>
                <Icon name="check" size={28} width={2} />
                <b>{title}</b>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <section id="how">
          <div className="w">
            <h2>From receipts to reimbursements</h2>
            <div className="phases">
              {PHASES.map((p) => (
                <div className="pc" key={p.kicker}>
                  <div className="im"><img src={p.img} width={p.w} height={p.h} alt={p.alt} loading="lazy" /></div>
                  <div className="bd">
                    <div className="k">{p.kicker}</div>
                    <h3>{p.title}</h3>
                    <div className="tags">
                      {p.tags.map(([icon, label]) => (
                        <span key={label}><Icon name={icon} />{label}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="gray">
          <div className="w">
            <h2>Before and after</h2>
            <div className="ba">
              <div className="before">
                <h3>Before</h3>
                <ul>{BEFORE_AFTER.map(([before]) => <li key={before}><span className="dot dot-x">&#10005;</span>{before}</li>)}</ul>
              </div>
              <div className="after">
                <h3>With Tallyable</h3>
                <ul>{BEFORE_AFTER.map(([, after]) => <li key={after}><span className="dot dot-ok">&#10003;</span>{after}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        <section id="faq">
          <div className="w faq">
            <div>
              <h2>Questions</h2>
              <p className="more">Something else? <a href={EMAIL}>Email Kevin</a></p>
            </div>
            <div className="acc">
              {FAQ.map(([q, a], i) => (
                <details key={q} open={i === 0}>
                  <summary>{q}<Icon name="chevron" size={20} color="#475569" width={1.8} /></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <div className="end">
          <div className="w">
            <h2>Done chasing down club receipts?</h2>
            <div className="ctas">
              <a className="btn btn-w" href={DEMO_URL}>Try the demo</a>
              <a className="btn btn-o" href={INVITE}>Ask for an invite</a>
            </div>
            <p className="fine">Invites go to a few clubs at a time while Kevin tests it. Email him at {CONTACT} with your name, club, school, Google email and next event date. He replies within a week.</p>
          </div>
        </div>
      </main>

      <footer>
        <div className="w">
          <span className="name">Tallyable</span>
          <nav aria-label="Footer">
            <a href={PRIVACY_URL}>Privacy</a>
            <a href={REPO_URL}>GitHub</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
