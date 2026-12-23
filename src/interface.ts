import barUrl from "../img/interface/bar.webp";
import deskUrl from "../img/interface/desk.webp";
import feelUrl from "../img/interface/feel.webp";
import fieldUrl from "../img/interface/field.webp";
import heroUrl from "../img/interface/hero.webp";
import logoUrl from "../img/interface/logo-light.svg";
import partiesUrl from "../img/interface/parties.webp";
import phoneUrl from "../img/interface/phone.webp";
import modelUrl from "../img/interface/model.webp";
import roadUrl from "../img/interface/road.webp";
import studioUrl from "../img/interface/studio.webp";
import { copy } from "./copy";

const c = copy.interface;
const segmentImages: Record<string, string> = {
  studio: studioUrl,
  parties: partiesUrl,
  bar: barUrl,
  road: roadUrl,
  field: fieldUrl,
};

function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

const listItems = (items: readonly string[]): string => items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");

const segmentFor = (slug: string) => c.segments.find((segment) => segment.slug === slug);

const mailto = (email: string, about = ""): string =>
  `mailto:${email}?subject=${encodeURIComponent(about ? `${c.contactSubject}: ${about}` : c.contactSubject)}`;

const contactButton = (email: string, about = ""): string =>
  `<a class="btn uv" href="${escapeHtml(mailto(email, about))}">${escapeHtml(c.contact)}</a>`;

function segmentMarkup(slug: string, contactEmail: string): string {
  const segment = segmentFor(slug) ?? c.segments[0];
  return `<img src="${escapeHtml(segmentImages[segment.slug])}" alt="${escapeHtml(segment.alt)}">
    <div class="if-segment-copy">
      <h4>${escapeHtml(segment.title)}</h4>
      <p>${escapeHtml(segment.text)}</p>
      <h5>${escapeHtml(c.setTitle)}</h5>
      <ul class="if-set">${listItems(segment.set)}</ul>
      ${contactButton(contactEmail, segment.choice)}
    </div>`;
}

export type InterfaceMix = { title: string; date?: string; length?: string; url?: string; tracklist?: string };

// The order of the versions inside public/interface/3d/index.html.
const modelIndex = (slug: string): number => Math.max(0, c.segments.findIndex((segment) => segment.slug === slug));

function videosMarkup(): string {
  if (!c.videos.length) return "";
  return `<section class="if-played">
      <h3>${escapeHtml(c.videosTitle)}</h3>
      <p>${escapeHtml(c.videosText)}</p>
      <div class="if-videos">${c.videos.map((video) => `<figure><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}" title="${escapeHtml(video.title)}" loading="lazy" allow="encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><figcaption>${escapeHtml(video.title)}</figcaption></figure>`).join("")}</div>
    </section>`;
}

function mixesMarkup(mixes: InterfaceMix[], embed: (url: string) => string): string {
  if (!mixes.length) return "";
  return `<section class="if-played" id="if-mixes">
      <h3>${escapeHtml(c.mixesTitle)}</h3>
      <p>${escapeHtml(c.mixesText)}</p>
      <div class="if-mixes">${mixes.map((mix) => `<article>
        <h4>${escapeHtml(mix.title)}</h4>
        <p class="note">${escapeHtml([mix.date, mix.length].filter(Boolean).join(", "))}</p>
        ${embed(mix.url ?? "").replace("<iframe ", '<iframe loading="lazy" ')}
        <p class="links"><a class="btn uv" href="${escapeHtml(import.meta.env.BASE_URL + (mix.tracklist ?? ""))}">${escapeHtml(c.mixTracklist)}</a><a class="btn" href="${escapeHtml(mix.url ?? "")}" target="_blank" rel="noopener">${escapeHtml(c.mixListen)}</a></p>
      </article>`).join("")}</div>
    </section>`;
}

export function interfaceView(slug: string, contactEmail: string, mixes: InterfaceMix[], embed: (url: string) => string): string {
  const chosen = segmentFor(slug) ?? c.segments[0];
  const linked = Boolean(segmentFor(slug));
  const tracklists = `${import.meta.env.BASE_URL}tracklists/`;
  return `<div class="if">
    <section class="if-hero if-dark">
      <img class="if-hero-photo" src="${escapeHtml(heroUrl)}" width="1920" height="1080" alt="${escapeHtml(c.heroImageAlt)}">
      <div class="if-hero-copy">
        <img class="if-logo" src="${escapeHtml(logoUrl)}" width="1590" height="240" alt="${escapeHtml(c.logoAlt)}">
        <h2>${escapeHtml(c.heroTitle)}</h2>
        <p>${escapeHtml(c.heroText)}</p>
        ${contactButton(contactEmail)}
      </div>
      <p class="if-status">${escapeHtml(c.heroStatus)}</p>
    </section>

    <section class="if-split">
      <img src="${escapeHtml(deskUrl)}" width="1000" height="800" alt="${escapeHtml(c.deskImageAlt)}">
      <div class="if-copy">
        <h3>${escapeHtml(c.deskTitle)}</h3>
        <ul class="if-parts">${listItems(c.deskParts)}</ul>
        <p class="if-price"><b>${escapeHtml(c.price)}</b> ${escapeHtml(c.priceVat)}</p>
        <p class="note">${escapeHtml(c.priceNote)}</p>
      </div>
    </section>

    <section class="if-pick" id="if-pick"${linked ? " data-linked" : ""}>
      <h3>${escapeHtml(c.pickTitle)}</h3>
      <p>${escapeHtml(c.pickText)}</p>
      <fieldset class="if-choices"><legend>${escapeHtml(c.pickLabel)}</legend>${c.segments.map((segment) =>
        `<label><input type="radio" name="if-segment" value="${escapeHtml(segment.slug)}"${segment === chosen ? " checked" : ""}><span>${escapeHtml(segment.choice)}</span></label>`).join("")}</fieldset>
      <div class="if-segment" aria-live="polite">${segmentMarkup(chosen.slug, contactEmail)}</div>
      <p class="note">${escapeHtml(c.setNote)}</p>
      <div class="if-model">
        <div class="if-copy">
          <h3>${escapeHtml(c.modelTitle)}</h3>
          <p>${escapeHtml(c.modelText)}</p>
        </div>
        <div class="if-stage">
          <img src="${escapeHtml(modelUrl)}" width="1600" height="900" loading="lazy" alt="${escapeHtml(c.modelImageAlt)}">
          <button class="btn uv" type="button" data-if-model>${escapeHtml(c.modelButton)}</button>
        </div>
        <p class="note">${escapeHtml(c.modelSize)}. <a href="${escapeHtml(import.meta.env.BASE_URL)}interface/3d/" target="_blank" rel="noopener">${escapeHtml(c.modelFull)}</a></p>
      </div>
    </section>

    <section class="if-feel if-dark">
      <img src="${escapeHtml(feelUrl)}" width="1920" height="1080" loading="lazy" alt="${escapeHtml(c.feelImageAlt)}">
      <div class="if-copy">
        <h3>${escapeHtml(c.feelTitle)}</h3>
        <p>${escapeHtml(c.feelText)}</p>
        <p class="note">${escapeHtml(c.feelNote)}</p>
      </div>
    </section>

    <section class="if-soft">
      <div class="if-copy">
        <h3>${escapeHtml(c.softTitle)}</h3>
        <p>${escapeHtml(c.softText)}</p>
      </div>
      <figure><img src="${escapeHtml(tracklists)}bonhomme-interface-2-4.jpg" width="1800" height="1130" loading="lazy" alt="${escapeHtml(c.softImageAlt)}"><figcaption class="note">${escapeHtml(c.softCaption)}</figcaption></figure>
    </section>

    ${videosMarkup()}
    ${mixesMarkup(mixes, embed)}

    <section class="if-guest">
      <figure><div class="if-phone"><div class="if-phone-screen"><img src="${escapeHtml(phoneUrl)}" width="760" height="1645" loading="lazy" alt="${escapeHtml(c.guestImageAlt)}"></div></div><figcaption class="note">${escapeHtml(c.guestCaption)}</figcaption></figure>
      <div class="if-copy">
        <h3>${escapeHtml(c.guestTitle)}</h3>
        <p>${escapeHtml(c.guestText)}</p>
        <ol class="if-steps">${c.guestSteps.map((step) => `<li><b>${escapeHtml(step.what)}</b><span>${escapeHtml(step.text)}</span></li>`).join("")}</ol>
        <p>${escapeHtml(c.guestEnd)}</p>
        <p class="note">${escapeHtml(c.guestNote)}</p>
      </div>
    </section>

    <section class="if-facts">
      <div class="if-copy">
        <h3>${escapeHtml(c.ownTitle)}</h3>
        <p>${escapeHtml(c.ownLead)}</p>
        <ul class="if-parts">${listItems(c.ownPoints)}</ul>
      </div>
      <div class="if-copy">
        <h3>${escapeHtml(c.planTitle)}</h3>
        <ol class="if-plan">${c.planSteps.map((step) => `<li><b>${escapeHtml(step.when)}</b><span>${escapeHtml(step.text)}</span></li>`).join("")}</ol>
        <p class="note">${escapeHtml(c.planNote)}</p>
      </div>
    </section>

    <section class="if-write if-dark">
      <h3>${escapeHtml(c.writeTitle)}</h3>
      <div class="if-copy">
        <p>${escapeHtml(c.writeText)}</p>
        ${contactButton(contactEmail)}
        <p class="note">${escapeHtml(contactEmail)}</p>
      </div>
    </section>

    <section class="if-questions">
      <h3>${escapeHtml(c.questionsTitle)}</h3>
      <div>${c.questions.map((item) => `<details><summary>${escapeHtml(item.q)}</summary><p>${escapeHtml(item.a)}</p></details>`).join("")}</div>
    </section>
  </div>`;
}

export function wireInterface(view: HTMLElement, contactEmail: string): void {
  const segment = view.querySelector<HTMLElement>(".if-segment");
  if (!segment) return;
  const chosen = (): string => view.querySelector<HTMLInputElement>('input[name="if-segment"]:checked')?.value ?? "";
  const stage = view.querySelector<HTMLElement>(".if-stage");
  stage?.querySelector("[data-if-model]")?.addEventListener("click", () => {
    stage.innerHTML = `<iframe src="${escapeHtml(import.meta.env.BASE_URL)}interface/3d/?embed#${modelIndex(chosen())}" title="${escapeHtml(c.modelFrame)}"></iframe>`;
    stage.querySelector("iframe")?.focus();
  });
  view.querySelectorAll<HTMLInputElement>('input[name="if-segment"]').forEach((choice) => {
    choice.addEventListener("change", () => {
      segment.innerHTML = segmentMarkup(choice.value, contactEmail);
      history.replaceState(null, "", `#interface-${choice.value}`);
      stage?.querySelector("iframe")?.contentWindow?.postMessage({ model: modelIndex(choice.value) }, window.location.origin);
    });
  });
  if (view.querySelector("[data-linked]")) {
    // A shared link such as #interface-bar opens on that choice. Wait for the scroll reset on navigation.
    window.setTimeout(() => view.querySelector("#if-pick")?.scrollIntoView(), 50);
  }
}
