import Image from "next/image";
import { AFTERCARE, FAQS, REVIEWS, SHOW_REVIEWS, STYLES } from "@/lib/content";
import { DEPOSIT_PERCENT, LOCATION, MIN_PRICE_NGN, NAV_LINKS, SOCIALS, WHATSAPP_DISPLAY, whatsappLink } from "@/lib/site";
import BookButton, { Naira } from "./BookButton";
import Socials from "./Socials";
import { WhatsAppIcon } from "./icons";
import StyleLink from "./StyleLink";
import HeroVideo from "./HeroVideo";

export function Hero() {
  return (
    <section className="hero has-video">
      <HeroVideo />
      <div className="wrap">
        <div>
          <div className="eyebrow">Custom tattoos &middot; Drawn by hand</div>
          <h1>Your idea.<br /><em>My pen.</em><br />Your skin.</h1>
          <p className="lead">
            Every piece I tattoo starts as an original drawing made just for you. No flash off the wall, no copies.
            Bring me the story, and I&rsquo;ll turn it into a design that is yours for life.
          </p>
          <div className="ctas">
            <BookButton />
            <a className="btn ghost" href="#designs">See the work</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Strip() {
  const words = [...STYLES.map((s) => s.name), "Custom designs"];
  const row = (hidden: boolean) => (
    <div className="strip-row" aria-hidden={hidden || undefined}>
      {words.map((w) => (
        <span key={w}><span className="w">{w}</span><i>&#10022;</i></span>
      ))}
    </div>
  );
  return (
    <div className="strip">
      <div className="strip-track">{row(false)}{row(true)}</div>
    </div>
  );
}

export function Styles() {
  const icons: Record<string, React.ReactNode> = {
    realism: (
      <>
        <defs>
          <radialGradient id="bg1" cx="38%" cy="35%" r="70%">
            <stop offset="0" stopColor="#d9d9d9" /><stop offset=".55" stopColor="#6e6e6e" /><stop offset="1" stopColor="#111" />
          </radialGradient>
        </defs>
        <circle cx="28" cy="28" r="20" fill="url(#bg1)" />
      </>
    ),
    fineline: <path d="M28 48 V 14 M28 22 C 22 18 18 20 16 24 M28 30 C 34 26 38 28 40 32 M28 14 C 26 10 30 8 28 6" />,
    lettering: <path d="M10 38 C 16 18 22 18 20 30 C 18 40 26 36 30 26 C 32 20 36 20 34 30 C 32 38 40 38 46 30" />,
    coverup: (
      <>
        <rect x="10" y="10" width="36" height="36" strokeDasharray="3 5" />
        <path d="M18 36 L36 18 M24 38 L38 24" stroke="#d3141c" strokeWidth="5" />
      </>
    ),
  };
  return (
    <section className="styles" id="styles">
      <div className="wrap">
        <div className="head-row">
          <div><div className="eyebrow">Styles</div><h2>What I draw</h2></div>
          <p>These are the four styles I specialise in. Not sure which one suits your idea? That&rsquo;s what the consult is for.</p>
        </div>
        <div className="sgrid">
          {STYLES.map((s) => (
            <div className="sty" key={s.key}>
              <svg viewBox="0 0 56 56" fill="none" stroke="#111" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {icons[s.key]}
              </svg>
              <div>
                <h3>{s.name}</h3>
                <p>{s.blurb}</p>
                <StyleLink style={s.key} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Pull() {
  return (
    <section className="pull">
      <div className="wrap">
        <p>&ldquo;Tell me the story. I&rsquo;ll draw what you can&rsquo;t put into words.&rdquo;</p>
        <small>Scotty</small>
      </div>
    </section>
  );
}

export function Process() {
  const steps = [
    { n: "01", t: "Consult", p: "Tell me your idea, the placement and the size. Send references, photos or just a feeling. A short chat in the studio or online.", s: "20–30 min · free" },
    { n: "02", t: "Sketch", p: `I draw your design by hand, built around your body and your story. A ${DEPOSIT_PERCENT}% deposit secures your spot in the book.`, s: "1–2 weeks" },
    { n: "03", t: "Refine", p: "We go over the drawing together before your session. Tweak the details, adjust the size and fit it to the placement.", s: "Up to 2 revisions" },
    { n: "04", t: "Ink", p: "Session day. Clean, private studio, single-use needles and full aftercare guidance so it heals as sharp as it was drawn.", s: "Aftercare included" },
  ];
  return (
    <section className="process" id="process">
      <div className="wrap">
        <div className="intro">
          <div className="eyebrow">How custom works</div>
          <h2>From idea to ink</h2>
          <p>Four simple steps. You stay involved the whole way, and nothing touches your skin until you love the drawing.</p>
        </div>
        <ol className="steps">
          {steps.map((s) => (
            <li className="step" key={s.n}>
              <div className="n">{s.n}</div>
              <h3>{s.t}</h3>
              <p>{s.p}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section className="about" id="about">
      <div className="wrap">
        <div className="portrait">
          {/* To use a real photo: put it in /public (e.g. /public/scotty.jpg) and replace the .ph block with
              <Image src="/scotty.jpg" alt="Scotty at work" fill className="portrait-photo" /> */}
          <div className="ph">
            <svg viewBox="0 0 64 64" fill="none" stroke="#555" strokeWidth="2.5" aria-hidden="true">
              <rect x="6" y="14" width="52" height="38" rx="3" /><circle cx="32" cy="33" r="10" /><path d="M22 14l4-6h12l4 6" />
            </svg>
            Photo of me at work
          </div>
          <div className="frame" />
          <div className="sig bl">Scotty</div>
        </div>
        <div>
          <div className="eyebrow">Hey, I&rsquo;m Scotty</div>
          <h2>That&rsquo;s my hand<br />on the logo</h2>
          <p>I&rsquo;ve been drawing since before I could hold a tattoo machine. After more than a decade tattooing, I opened my own studio with one rule: every client gets an original drawing.</p>
          <p>I specialise in black &amp; grey realism, fine line, lettering &amp; script and cover-ups, so whatever your idea is, I&rsquo;ll draw it in the style that suits it best.</p>
          <blockquote>&ldquo;I don&rsquo;t sell tattoos off a wall. I draw your story, then I put it on you.&rdquo;</blockquote>
          <ul>
            <li>Licensed &amp; fully insured</li>
            <li>Private, appointment-only studio</li>
            <li>Available for travel</li>
            <li>Cover-ups &amp; rework welcome</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Pricing() {
  const factors = [
    { t: "Size", p: "Bigger pieces take more time in the chair, so they cost more." },
    { t: "Design", p: "Detail, shading and how complex the drawing is." },
    { t: "Placement", p: "Some areas of the body are harder to tattoo and take longer." },
  ];
  return (
    <section className="pricing" id="pricing">
      <div className="wrap">
        <div className="head-row">
          <div><div className="eyebrow">Pricing</div><h2>Every piece<br />is priced for you</h2></div>
          <p>No two custom tattoos are the same, so neither is the price. Your quote depends on three things.</p>
        </div>
        <div className="price-wrap">
          <div className="minbox">
            <div className="from">Minimum price</div>
            <div className="price"><Naira amount={MIN_PRICE_NGN} /></div>
            <p>Tattoos start from <Naira amount={MIN_PRICE_NGN} />. A {DEPOSIT_PERCENT}% deposit secures your session and comes off the final price.</p>
            <BookButton message="Hi Scotty! I'd like a quote for a tattoo. Here's my idea, size and placement:" />
            <span className="note2">Book a session on WhatsApp for your exact quote.</span>
          </div>
          <div className="factors">
            {factors.map((f, i) => (
              <div className="factor" key={f.t}>
                <b>0{i + 1}</b>
                <div><h3>{f.t}</h3><p>{f.p}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="faq" id="faq">
      <div className="wrap">
        <div>
          <div className="eyebrow">Good to know</div>
          <h2>Questions,<br />answered</h2>
          <p className="faq-sub">
            Can&rsquo;t find what you need? <a href={whatsappLink("Hi Scotty! I have a question:")} target="_blank" rel="noopener noreferrer">Send me a message on WhatsApp</a> and I&rsquo;ll get back to you.
          </p>
          <div className="care" id="aftercare">
            <h3>Aftercare in 4 steps</h3>
            <ol>{AFTERCARE.map((a) => <li key={a}>{a}</li>)}</ol>
          </div>
        </div>
        <div>
          {FAQS.map((f, i) => (
            <details className="qa" key={f.q} open={i === 0}>
              <summary><h3>{f.q}</h3></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Reviews() {
  if (!SHOW_REVIEWS) return null;
  return (
    <section className="reviews">
      <div className="wrap">
        <div className="head-row">
          <div><div className="eyebrow">Client words</div><h2>Worn with pride</h2></div>
          <p>What clients say after their session.</p>
        </div>
        <div className="grid">
          {REVIEWS.map((r) => (
            <blockquote className="rev" key={r.name}>
              <div className="stars" aria-label="5 out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
              <p>&ldquo;{r.quote}&rdquo;</p>
              <b>{r.name}</b>
              <small>{r.detail}</small>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Booking() {
  return (
    <section className="booking" id="book">
      <div className="wrap">
        <div>
          <div className="eyebrow">Book on WhatsApp</div>
          <h2>Let&rsquo;s draw<br />something new</h2>
          <p className="sub">
            No forms. Message me on WhatsApp with your idea and I&rsquo;ll get back to you to set up a free consult.
            Tattoos start from <Naira amount={MIN_PRICE_NGN} />, and a {DEPOSIT_PERCENT}% deposit secures your session.
          </p>
          <div className="chat" aria-hidden="true">
            <div className="hd"><div className="av">S</div><div>Scotty Tattoo Studio<small>Usually replies within a day</small></div></div>
            <div className="bub">Hi Scotty! I&rsquo;d love a fine line rose on my inner forearm, about 10 cm. Here are some photos I like</div>
            <div className="bub in">Love that idea. Let&rsquo;s set up a quick consult this week and I&rsquo;ll start sketching.</div>
          </div>
          <div className="eyebrow muted">What to send me</div>
          <ol className="wa-box">
            <li><b>1</b>Your idea and the story behind it</li>
            <li><b>2</b>Placement and rough size</li>
            <li><b>3</b>The style you like</li>
            <li><b>4</b>Any reference photos</li>
          </ol>
          <BookButton icon />
          <span className="wa-num">Opens a chat with me on WhatsApp &middot; {WHATSAPP_DISPLAY}</span>
        </div>
        <aside>
          <div className="info">
            <h3>Find me</h3>
            <dl>
              <div><dt>Location</dt><dd>{LOCATION.city}, {LOCATION.region}, {LOCATION.country}<br />Available for travel</dd></div>
              <div><dt>Bookings</dt><dd>Strictly by appointment<br />{DEPOSIT_PERCENT}% deposit required</dd></div>
              <div><dt>WhatsApp</dt><dd><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">{WHATSAPP_DISPLAY}</a></dd></div>
              <div><dt>Instagram</dt><dd><a href={SOCIALS.instagram.url} target="_blank" rel="noopener noreferrer">{SOCIALS.instagram.handle}</a></dd></div>
              <div><dt>TikTok</dt><dd><a href={SOCIALS.tiktok.url} target="_blank" rel="noopener noreferrer">{SOCIALS.tiktok.handle}</a></dd></div>
              <div><dt>Facebook</dt><dd><a href={SOCIALS.facebook.url} target="_blank" rel="noopener noreferrer">{SOCIALS.facebook.handle}</a></dd></div>
            </dl>
            <a className="map" href={LOCATION.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label="Open Benin City in Google Maps">
              <div className="pin" /><span>{LOCATION.city}</span>
            </a>
            <Socials />
          </div>
          <p className="note">18+ only. Valid photo ID required on the day.</p>
        </aside>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="fcols">
          <div>
            <span className="bl flogo">Scotty</span>
            <p className="ftag">Custom tattoos I draw by hand, one client at a time. Strictly by appointment.</p>
          </div>
          <div>
            <h4>Find me</h4>
            <p>{LOCATION.city}, {LOCATION.country}<br />Available for travel<br />
              <a className="f-wa" href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="Chat with Scotty on WhatsApp" title="Chat on WhatsApp"><WhatsAppIcon /></a></p>
          </div>
          <div>
            <h4>Studio</h4>
            <ul>
              {NAV_LINKS.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}
              <li><a href="#aftercare">Aftercare</a></li>
            </ul>
          </div>
          <div>
            <h4>Good to know</h4>
            <ul><li>Strictly by appointment</li><li>{DEPOSIT_PERCENT}% deposit required</li><li>18+ with photo ID</li></ul>
            <h4 className="follow">Follow</h4>
            <Socials className="socials fsoc" />
          </div>
        </div>
        <div className="fbot">
          <span>&copy; {new Date().getFullYear()} Scotty Tattoo Studio. All designs are original and copyright of the artist.</span>
        </div>
      </div>
    </footer>
  );
}
