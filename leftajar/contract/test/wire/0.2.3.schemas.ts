// @ts-nocheck
/**
 * How version 0.2.3 of the extension reads each reply. NEVER EDIT THIS AFTER 0.2.3 HAS BEEN RELEASED, and never import it
 * outside the tests. It is the contract bundled as it stood, and imports nothing of ours, so that a change in contract/src cannot change it too.
 */
// src/api.ts
import * as z18 from "zod";

// src/calls.ts
import * as z3 from "zod";

// src/address.ts
import * as z from "zod";
var systemSchemes = ["about:", "chrome:", "chrome-extension:", "chrome-untrusted:", "devtools:", "file:"];
function readAddress(url) {
  let parsed;
  try {
    parsed = new URL(url.startsWith("blob:") ? url.slice(5) : url);
  } catch {
    return { kind: "opaque" };
  }
  if (systemSchemes.includes(parsed.protocol)) return { kind: "system" };
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return { kind: "opaque" };
  return { kind: "web", host: parsed.hostname.replace(/\.$/, ""), path: parsed.pathname };
}
function isOnSite(url, domains) {
  const address = readAddress(url);
  return address.kind === "web" && domains.some((d) => address.host === d || address.host.endsWith("." + d));
}
var longest = 2e3;
function reportableUrl(url) {
  if (readAddress(url).kind !== "web") return null;
  let { origin, pathname } = new URL(url.startsWith("blob:") ? url.slice(5) : url);
  while ((origin + pathname).length > longest) ({ origin, pathname } = new URL((origin + pathname).slice(0, longest).replace(/%[0-9a-f]?$/i, "")));
  return origin + pathname;
}
var maySend = (url) => url.length <= longest && /^https?:\/\/[^/?#@]+(\/[^?#]*)?$/i.test(url) && readAddress(url).kind === "web";
var Page = z.object({
  url: z.string().refine(maySend, "Send the output of reportableUrl(): no query, fragment or credentials"),
  title: z.string().max(300)
});

// src/primitives.ts
import * as z2 from "zod";
z2.config({ jitless: true });
var Id = z2.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
var Instant = z2.iso.datetime();
var LocalDate = z2.iso.date();
var ShortText = z2.string().trim().min(1).max(300);
var Count = z2.number().int().min(0);

// src/calls.ts
var CallKind = z3.enum(["meet", "teams", "zoom", "other"]);
var callKinds = CallKind.options;
var services = [
  { id: "meet", name: "Google Meet", kind: "meet", sites: ["meet.google.com"], always: true, joins: /^\/([a-z]{3}-[a-z]{4}-[a-z]{3}|lookup\/[^/]+|new)\/?$/i },
  { id: "teams", name: "Microsoft Teams", kind: "teams", sites: ["teams.microsoft.com", "teams.live.com", "teams.cloud.microsoft"], always: true, joins: /^\/(l\/(meetup-join|call)|meet|light-meetings)\//i },
  { id: "zoom", name: "Zoom", kind: "zoom", sites: ["zoom.us", "zoom.com", "zoomgov.com"], always: true, joins: /^\/(j|s|my|w|wc)\/(?!join\/?$|home\/?$|leave)[^/]+/i },
  { id: "webex", name: "Webex", kind: "other", sites: ["webex.com"], always: true, joins: /^\/(meet|join)\/[^/]+/i },
  { id: "facetime", name: "FaceTime", kind: "other", sites: ["facetime.apple.com"], always: true, joins: /^\/join/i },
  { id: "whereby", name: "Whereby", kind: "other", sites: ["whereby.com"], always: true },
  { id: "jitsi", name: "Jitsi Meet", kind: "other", sites: ["meet.jit.si"], always: true, joins: /^\/(?!static\/)[^/.]+\/?$/ },
  { id: "whatsapp", name: "WhatsApp", kind: "other", sites: ["web.whatsapp.com", "call.whatsapp.com"], always: false },
  { id: "messenger", name: "Messenger", kind: "other", sites: ["messenger.com", "facebook.com"], always: false, joins: /^\/groupcall\//i },
  { id: "instagram", name: "Instagram", kind: "other", sites: ["instagram.com"], always: false },
  { id: "snapchat", name: "Snapchat", kind: "other", sites: ["snapchat.com"], always: false },
  { id: "discord", name: "Discord", kind: "other", sites: ["discord.com"], always: false },
  { id: "slack", name: "Slack", kind: "other", sites: ["app.slack.com"], always: false }
];
var callSites = services.filter((s) => s.always).flatMap((s) => s.sites);
var CallSeen = z3.object({ id: Id, service: Id, from: Instant, to: Instant }).refine((c) => Date.parse(c.from) <= Date.parse(c.to), "A call cannot end before it starts");
var Tell = z3.object({ id: Id, at: Instant });
var seen = z3.object({ by: ShortText, at: Instant }).nullable();
var CallView = z3.object({ callId: Id, service: ShortText, from: Instant, to: Instant, seen });
var TellView = z3.object({ tellId: Id, at: Instant, seen });
var ClockTime = z3.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a time such as 16:30");
var CallHours = z3.union([z3.literal("any"), z3.literal("none"), z3.object({ from: ClockTime, to: ClockTime }).refine((h) => h.from < h.to, "It must end after it starts")]);
var CallRules = z3.object({ allowed: z3.array(CallKind).max(callKinds.length), weekdays: CallHours, weekend: CallHours });
var goodbyeMs = 10 * 6e4;

// src/laptop.ts
import * as z5 from "zod";

// src/version.ts
import * as z4 from "zod";
var Version = z4.string().regex(/^(0|[1-9]\d{0,4})(\.(0|[1-9]\d{0,4})){0,3}$/, "Use a version such as 0.1.0").refine((v) => v.split(".").every((part) => Number(part) <= 65535), "No part may be over 65535").refine((v) => v.split(".").some((part) => part !== "0"), "Chrome refuses a version of all zeros");
var Release = z4.object({
  extensionId: z4.string().regex(/^[a-p]{32}$/),
  version: Version,
  /** A name in the same directory, never a path. */
  file: z4.string().regex(/^leftajar-[0-9.]+\.crx$/),
  sha256: z4.string().regex(/^[0-9a-f]{64}$/),
  minimumChrome: Version
});

// src/laptop.ts
var PairingCode = z5.string().regex(/^[A-HJ-NP-Z2-9]{8}$/);
var PairRequest = z5.object({
  code: PairingCode,
  /** Made once by the extension and kept. Pairing again with it, for the same child, replaces the token and adds no second laptop. */
  installId: Id,
  laptopName: ShortText,
  version: Version
});
var PairReply = z5.object({
  deviceId: Id,
  token: z5.string().min(32),
  childName: ShortText,
  keptDays: Count,
  /** So that a laptop joined again for the same child, but as a new laptop, still sends what was waiting. */
  childId: Id.optional(),
  /** So that the first picture has the right time even if the laptop's clock is wrong. */
  serverTime: Instant.optional(),
  timeZone: ShortText.optional()
});
var Area = z5.object({ left: z5.number().int(), top: z5.number().int(), width: Count, height: Count });
var Source = z5.object({
  kind: z5.literal("window"),
  windowId: z5.number().int(),
  area: Area,
  /** The window in use. */
  front: z5.boolean()
});
var limits = {
  /** Chrome takes two a second, so eight is about four seconds. */
  picturesInAMinute: 8,
  /** Characters of base64, for one picture and for a whole minute. Send a picture that is too big as not pictured. */
  picture: 4e6,
  minute: 16e6,
  small: 6e4,
  /** The server must accept a body this big. */
  bodyBytes: 17e6
};
var taken = { id: Id, takenAt: Instant };
var PictureUpload = z5.object({
  ...taken,
  mime: z5.literal("image/jpeg"),
  /** Full width, never shrunk: small words are the point. */
  full: z5.base64().min(1).max(limits.picture),
  /** About 320 wide, for the strip. null if the laptop could not make one. */
  small: z5.base64().min(1).max(limits.small).nullable()
});
var PictureRef = z5.object({ ...taken, hasSmall: z5.boolean() });
var windowIn = (picture) => z5.discriminatedUnion("pictured", [
  z5.object({ pictured: z5.literal(true), source: Source, page: Page, picture }),
  z5.object({ pictured: z5.literal(false), source: Source })
]);
var minuteOf = (window) => z5.object({
  id: Id,
  /** When the minute's work began, corrected by the server's clock. */
  at: Instant,
  /** Every display, so that positions can be drawn. Empty if Chrome would not say. */
  screens: z5.array(Area).max(8),
  windows: z5.array(window).min(1).max(50),
  /** No Chrome window was in use: an Android app, the launcher or the view of all open windows. Files and Settings count as Chrome windows. */
  otherAppInFront: z5.boolean()
});
var MinuteUpload = minuteOf(windowIn(PictureUpload)).superRefine((minute, ctx) => {
  const pictures = minute.windows.flatMap((w) => w.pictured ? [w.picture] : []);
  const refuse = (message) => {
    ctx.addIssue({ code: "custom", path: ["windows"], message });
  };
  if (pictures.length === 0) refuse("A minute with no picture is a gap");
  if (pictures.length > limits.picturesInAMinute) refuse("Too many pictures");
  if (new Set(pictures.map((p) => p.id)).size !== pictures.length) refuse("Two pictures share an id");
  if (pictures.reduce((sum, p) => sum + p.full.length + (p.small?.length ?? 0), 0) > limits.minute) refuse("Pictures too big together");
});
var Minute = minuteOf(windowIn(PictureRef));
var GapReason = z5.enum([
  /** Locked, asleep, or nobody there and nothing playing. */
  "not-in-use",
  "not-pictured",
  /** No Chrome window was in use: an Android app, the launcher or an empty desk. Files and Settings are 'not-pictured'. */
  "other-app",
  /** An ordinary page, but Chrome or our own code failed. */
  "failed",
  /** Taken, then dropped because the queue was full or the picture too old. */
  "no-room"
]);
var span = { from: Instant, to: Instant };
var forwards = (gap) => Date.parse(gap.from) < Date.parse(gap.to);
var Gap = z5.object({ id: Id, ...span, reason: GapReason }).refine(forwards, "A gap must end after it starts");
var ShownGap = z5.object({ ...span, reason: z5.enum([...GapReason.options, "no-word"]) }).refine(forwards, "A gap must end after it starts");
var Heartbeat = z5.object({
  sentAt: Instant,
  version: Version,
  /** Minutes in the queue. */
  waiting: Count,
  /** Ordinary pages have failed for ten minutes, or Chrome has let us look inside none for half an hour. Pages we leave out must never set this. */
  picturesFailing: z5.boolean(),
  /** Which Chrome, as in "160". A new one can stop us. Anything odd is dropped, because a heartbeat must never fail for it. */
  chrome: z5.string().regex(/^\d{1,5}$/).optional().catch(void 0),
  /** This version tells of calls and keeps to the rules for them. An older one says nothing, and a parent must know that. */
  watchesCalls: z5.boolean().optional().catch(void 0)
});
var HeartbeatReply = z5.object({
  serverTime: Instant,
  /** null until there has been a release. */
  newestVersion: Version.nullable(),
  /** The child is told this number. */
  keptDays: Count,
  /** The household's, so that the child's page has the right times when the server cannot be reached. */
  timeZone: ShortText.optional(),
  /** What a parent allows, or null for no limits. Left out by an older server. One we cannot read must not cost us the rest. */
  callRules: CallRules.nullable().optional().catch(void 0),
  /** May this laptop copy the comments shown in Google documents? Only a plain yes counts. Left out by an older server. */
  copyMessages: z5.boolean().optional().catch(void 0),
  /** 'usual', 'none' or a parent's own words: help-line.ts. Left out by an older server, whose laptops showed Childline. */
  helpLine: ShortText.optional().catch(void 0)
});

// src/routes.ts
import * as z16 from "zod";

// src/asks.ts
import * as z7 from "zod";

// src/sites.ts
import * as z6 from "zod";

// src/help-sites.ts
var helpSites = [
  "beateatingdisorders.org.uk",
  "ceop.police.uk",
  "ceopeducation.co.uk",
  "childbereavementuk.org",
  "childline.org.uk",
  "childrenscommissioner.gov.uk",
  "coramkidscape.org.uk",
  "giveusashout.org",
  "hopeagain.org.uk",
  "kooth.com",
  "nacoa.org.uk",
  "nationalbullyinghelpline.co.uk",
  "nspcc.org.uk",
  "refuge.org.uk",
  "samaritans.org",
  "themix.org.uk",
  "winstonswish.org",
  "youngminds.org.uk",
  "iwf.org.uk",
  // Report Remove, where Childline hands a child on
  "nationaldahelpline.org.uk",
  // Refuge's chat
  "safecall.org.uk",
  // was Runaway Helpline
  "solunaapp.com",
  // Kooth's new name and address, September 2026
  "talkgrief.org",
  // Child Bereavement UK, ages 13 to 25
  // Not help sites, but where a help site sends a child. Exact hosts only. Never show these names to a child.
  "childbereavementuk.tfaforms.net",
  // Child Bereavement UK's message form
  "secure.callhandling.co.uk",
  // Beat's chat window
  "validate.perfdrive.com"
  // the robot check in front of CEOP
];

// src/sites.ts
var Domain = z6.string().max(253).regex(/^(?=.*[a-z])[a-z0-9-]+(\.[a-z0-9-]+)+$/, "Use a bare lower-case domain such as example.org").refine((d) => !d.startsWith("www."), "Leave out www: example.org already covers www.example.org");
var PathStart = z6.string().max(500).regex(/^(\/[^/?#\s]+)+$/, "Use a path such as /games, with no trailing slash");
var Site = z6.object({ domain: Domain, path: PathStart.nullable() });
var SiteKind = z6.enum([
  /** The homework list. Free, no button, and nothing of ours shuts it but laptop hours, if the parents set any. */
  "school",
  /** Neither: search results, the library. Free, no button, and its minutes are not recorded. */
  "neutral",
  /** Could be either: For school, and Just finding out. Fun until the child says. */
  "either",
  /** Fun, but one page of it may be set work, such as a video. For school only, for that page. */
  "play",
  /** Fun. No button. */
  "just-play",
  /** Shut until a parent says yes. */
  "ask",
  /** Shut. No amount of time opens it. */
  "closed"
]);
var SiteRule = Site.extend({ kind: SiteKind });
var google = (kind, domain, ...paths) => paths.map((path) => ({ domain, path, kind }));
var alone = (...sites) => sites.map((s) => ({ ...s, alone: true }));
var homeworkItself = [
  ...google("school", "docs.google.com", "/document", "/spreadsheets", "/presentation", "/forms"),
  ...google("either", "docs.google.com", "/document/d/e", "/spreadsheets/d/e", "/presentation/d/e"),
  ...google("school", "drive.google.com", null),
  ...google("school", "classroom.google.com", null),
  ...google("neutral", "accounts.google.com", null),
  ...alone(...google("neutral", "google.com", "/search")),
  ...alone(...google("neutral", "google.co.uk", "/search"))
];
var frontDoors = [
  ...google("school", "docs.google.com", "/", "/open"),
  ...["slides.google.com", "sheets.google.com", "forms.google.com", "forms.gle"].flatMap((domain) => google("school", domain, null)),
  ...["google.com", "google.co.uk"].flatMap((domain) => alone(...google("neutral", domain, "/", "/url"))),
  // "/url" passes a link on: see destination()
  ...google("neutral", "accounts.youtube.com", null)
  // a step of every Google sign-in
];
var builtInSites = [...homeworkItself, ...frontDoors];
var neverShut = homeworkItself.filter((s) => s.kind !== "either");

// src/copies.ts
function inner(url) {
  const address = readAddress(url);
  if (address.kind !== "web" || url.startsWith("blob:")) return [];
  const { host, path } = address;
  const { search, searchParams } = new URL(url);
  const whole = (found) => /^https?:\/\//i.test(found) ? found : "https://" + found;
  const full = (found) => found ? [whole(found) + search] : [];
  const named = (...names) => names.flatMap((n) => searchParams.getAll(n)).filter((found) => /^https?:\/\//i.test(found));
  if (host.endsWith(".translate.goog")) return full(host.slice(0, -".translate.goog".length).replace(/--|-/g, (dash) => dash === "-" ? "." : "-") + path);
  if (/^translate\.google\./.test(host)) return searchParams.getAll("u").filter(Boolean).map(whole);
  if (/^(www\.)?translatetheweb\.com$/.test(host)) return searchParams.getAll("a").filter(Boolean).map(whole);
  if (/^(www\.)?google\./.test(host) && path === "/url") return named("q", "url");
  if (/^(www\.)?google\./.test(host) && path === "/imgres") return named("imgurl", "imgrefurl");
  if (/^((www|m|music)\.)?youtube\.com$/.test(host) && path === "/redirect") return named("q");
  if (host === "web.archive.org") return full(/^\/(?:web|save)\/(?:[^/.:]+\/)?(.+?)\**$/.exec(path)?.[1]?.replace(/^(https?):\/+/i, "$1://"));
  if (/(^|\.)(cdn\.ampproject\.org|bing-amp\.com)$/.test(host)) return full(/^\/\w+\/(?:s\/)?(.+)$/.exec(path)?.[1]);
  if (/^www\.(google|bing)\./.test(host)) return full(/^\/amp\/(?:s\/)?(.+)$/.exec(path)?.[1]);
  return [];
}

// src/private.ts
function unwrap(url) {
  const all = [url];
  let last = [url];
  for (let depth = 1; depth < 4; depth += 1) all.push(...last = last.flatMap(inner));
  return { all, tooDeep: last.some((u) => inner(u).length > 0) };
}
var layers = (url) => unwrap(url).all;
var isHelpSite = (url) => layers(url).some((u) => isOnSite(u, helpSites));

// src/asks.ts
var base = {
  id: Id,
  at: Instant,
  /** The child's own. */
  words: ShortText.nullable()
};
var Ask = z7.discriminatedUnion("kind", [
  z7.object({ ...base, kind: z7.literal("time"), minutes: z7.number().int().min(1).max(120) }),
  z7.object({
    ...base,
    kind: z7.literal("site"),
    title: z7.string().max(300),
    url: z7.string().refine((url) => reportableUrl(url) === url && !isHelpSite(url), "Send the output of reportableUrl(), and never a help site")
  })
]);
var AskAnswerInput = z7.object({
  askId: Id,
  says: z7.enum(["yes", "no"]),
  note: ShortText.nullable(),
  /** A yes needs one of these. The server makes the order or changes the rules. */
  minutes: z7.number().int().min(1).max(240).nullable(),
  open: z7.object({
    site: Site,
    as: SiteKind.extract(["school", "neutral", "either", "play", "just-play"]),
    /** null is always. */
    until: Instant.nullable()
  }).nullable()
}).refine((a) => a.says === "yes" === (a.minutes !== null || a.open !== null), "A yes gives something, and a no gives nothing");
var AskAnswer = z7.object({ askId: Id, says: z7.enum(["yes", "no"]), note: ShortText.nullable(), by: ShortText, at: Instant });

// src/claims.ts
import * as z9 from "zod";

// src/times.ts
import * as z8 from "zod";
z8.config({ jitless: true });
var ClockTime2 = z8.string().regex(/^(0[4-9]|1\d|2[0-3]):[0-5]\d$/, "Use a time from 04:00 to 23:59");
var forwards2 = (s) => Date.parse(s.from) < Date.parse(s.to);

// src/claims.ts
var Button = z9.enum(["for-school", "finding-out"]);
var Claim = z9.object({
  id: Id,
  button: Button,
  /** May start up to five minutes before the press. A press after the time it speaks of ("that was for school") changes no count. */
  from: Instant,
  to: Instant,
  pressedAt: Instant,
  /** null while it goes on: the laptop moves `to` along. */
  finishedAt: Instant.nullable(),
  /** The child's own: "volcano poster". */
  words: ShortText.nullable(),
  /** For a 'play' site, the one page it covers. null covers every 'either' page. The laptop tells two videos apart itself: the address here has no "?v=". */
  page: Page.nullable()
}).refine(forwards2, "Must end after it starts");
var span2 = { deviceId: Id, from: Instant, to: Instant };
var AnswerInput = z9.object({ id: Id, childId: Id, ...span2, says: z9.enum(["school", "own-interest", "not-sure"]) }).refine(forwards2, "Must end after it starts");
var Answer = AnswerInput.safeExtend({ by: ShortText, at: Instant });
var CorrectionInput = z9.object({
  id: Id,
  childId: Id,
  ...span2,
  /** That parent's own answer, which this follows. */
  answerId: Id,
  way: z9.enum(["give-back", "take"]),
  minutes: z9.number().int().min(1).max(1440),
  /** The day of play it changes. */
  day: LocalDate
}).refine(forwards2, "Must end after it starts");
var Correction = CorrectionInput.safeExtend({ by: ShortText, at: Instant });

// src/orders.ts
import * as z10 from "zod";
var span3 = { from: Instant, to: Instant };
var give = z10.object({ kind: z10.literal("give"), day: LocalDate, minutes: z10.number().int().min(1).max(240) });
var stopFun = z10.object({ kind: z10.literal("stop-fun"), ...span3 });
var funUntil = z10.object({ kind: z10.literal("fun-until"), ...span3 });
var openSite = z10.object({ kind: z10.literal("open-site"), site: Site, as: SiteKind.extract(["school", "neutral", "either", "play", "just-play"]), ...span3 });
var Press = z10.discriminatedUnion("kind", [give, stopFun, funUntil, openSite]).refine((p) => p.kind === "give" || forwards2(p), "Must end after it starts");
var CodeOrder = z10.object({
  kind: z10.literal("code"),
  ...span3,
  gives: z10.array(z10.object({ day: LocalDate, minutes: z10.number().int().min(1).max(240) })).min(1).max(2)
}).refine(forwards2, "Must end after it starts");
var correct = z10.object({ kind: z10.literal("correct"), day: LocalDate, minutes: z10.number().int().min(-1440).max(1440).refine((m) => m !== 0, "Must move something"), correctionId: Id });
var Known = z10.object({
  id: Id,
  by: ShortText,
  at: Instant,
  what: z10.union([Press, correct, CodeOrder])
});
var Order = z10.union([Known, z10.object({ id: Id }).transform(({ id }) => ({ id, by: null, at: null, what: null }))]);
var OrderAnswer = z10.object({ id: Id, at: Instant, result: z10.enum(["done", "cannot"]) });
var Arrival = z10.enum([
  "waiting",
  "done",
  "cannot",
  /** It ended before the laptop heard of it. */
  "too-late",
  /** Older than 0.2.0. It will hear nothing until it updates. */
  "laptop-too-old"
]);

// src/pot.ts
import * as z12 from "zod";

// src/rules.ts
import * as z11 from "zod";
var DayType = z11.enum(["school", "weekend", "holiday"]);
var Dates = z11.object({ from: LocalDate, to: LocalDate }).refine((d) => d.from <= d.to, "Ends before it starts");
var Calendar = z11.object({
  terms: z11.array(Dates).max(20),
  /** Half terms, bank holidays, training days. */
  daysOff: z11.array(z11.object({ name: ShortText, dates: Dates })).max(60),
  /** After this, Monday to Friday count as school days. Warn the parents 60 days before. */
  knownUntil: LocalDate,
  /** A parent's word for one date, such as a snow day. Beats everything. */
  chosen: z11.array(z11.object({ date: LocalDate, type: DayType })).max(100)
});
var DayPlan = z11.object({
  funMinutes: z11.number().int().min(0).max(1440),
  funOpens: ClockTime2,
  /** null: homework may start at any hour. */
  laptopOpens: ClockTime2.nullable()
});
var Night = z11.object({
  funCloses: ClockTime2,
  /** null: homework never closes. Homework is unlimited, so this is the default until the parents choose a time. */
  laptopCloses: ClockTime2.nullable()
});
var minutes = z11.number().int().min(0).max(1440);
var RulesDraft = z11.object({
  timeZone: z11.string().refine((timeZone) => {
    try {
      return Boolean(new Intl.DateTimeFormat("en-GB", { timeZone }));
    } catch {
      return false;
    }
  }, "Not a time zone"),
  /** The homework list is the ones that say 'school'. builtInSites are in force as well. */
  sites: z11.array(SiteRule).max(2e3),
  /** What a site on no list is. */
  unlisted: SiteKind.extract(["either", "just-play", "ask"]),
  calendar: Calendar,
  days: z11.object({ school: DayPlan, weekend: DayPlan, holiday: DayPlan }),
  /** Closing times look at tomorrow: Sunday is a night before school, and Friday is not. */
  nights: z11.object({ beforeSchool: Night, other: Night }),
  /** Free minutes a day for sites on no list, or before unlistedAfter was chosen for the two buttons, shared. */
  trustMinutes: minutes,
  /** For school, once those are gone: still free, or fun time that a parent can give back? Just finding out always becomes fun. */
  schoolPastTrust: z11.enum(["stays-free", "uses-fun"]),
  /**
   * What a page on no list does once the day's free minutes are gone, for whichever way the parents choose. Not there: the two buttons, as
   * before. A family starts with 'uses-fun', and the limits sheet changes it.
   */
  unlistedAfter: z11.enum(["uses-fun", "stays-free"]).optional(),
  /** May a parent's answer take minutes from another day? If not, answers only give back. */
  mayTakeMinutes: z11.boolean(),
  /** Say how long is left at these many minutes. */
  warnAt: z11.array(z11.number().int().min(1).max(60)).max(5)
}).superRefine((draft, ctx) => {
  const wrong = (path, message) => {
    ctx.addIssue({ code: "custom", path, message });
  };
  const keys = draft.sites.map((s) => s.domain + (s.path ?? ""));
  keys.forEach((key, i) => {
    if (keys.indexOf(key) !== i) wrong(["sites", i], "Already in the list");
  });
  for (const day of DayType.options) for (const night of ["beforeSchool", "other"]) {
    if (draft.days[day].funOpens >= draft.nights[night].funCloses) wrong(["nights", night], "Fun closes before it opens");
  }
  for (const night of ["beforeSchool", "other"]) {
    const { funCloses, laptopCloses } = draft.nights[night];
    if (laptopCloses !== null && laptopCloses < funCloses) wrong(["nights", night], "Homework cannot shut before fun does");
  }
});
var Rules = RulesDraft.safeExtend({
  childId: Id,
  /** Goes up with each save. After a restored backup the server must start above the highest any laptop reports. */
  version: z11.number().int().min(1),
  /** The day of play it starts. Tomorrow unless a parent says today. */
  startsOn: LocalDate,
  savedBy: ShortText,
  savedAt: Instant
});

// src/pot.ts
var Counted = z12.object({
  /** On the minute, by the server's clock. */
  at: Instant.refine((at) => Date.parse(at) % 6e4 === 0, "Must be on the minute"),
  /** 'trust' is a button's free time. 'school' is the homework list, and For school after trust time if that stays free. */
  as: z12.enum(["fun", "trust", "school"]),
  seconds: z12.number().int().min(1).max(60),
  /** The button in force, also when the minute went to 'fun'. */
  claimId: Id.nullable()
});
var Used = z12.object({ day: LocalDate, funSeconds: z12.number().int().min(0), trustSeconds: z12.number().int().min(0) });

// src/plane-codes.ts
import * as z13 from "zod";
var CodeSecret = z13.string().regex(/^[A-Z2-7]{32}$/);
var minutes2 = z13.number().int().min(5).max(240);
var CodeSetting = z13.object({ version: Count, secret: CodeSecret.nullable(), minutes: minutes2 });
var CodeChange = z13.discriminatedUnion("what", [
  z13.object({ what: z13.literal("make"), minutes: minutes2 }),
  z13.object({ what: z13.literal("minutes"), minutes: minutes2 }),
  z13.object({ what: z13.literal("stop") })
]);
var UsedCode = z13.object({ id: Id, at: Instant, what: CodeOrder });
var CodeView = z13.object({
  /** null: none, or stopped. */
  setting: z13.object({ minutes: minutes2, by: ShortText, at: Instant }).nullable(),
  /** Did it say, when last heard, that it knows what codes are? If not it must update first. Not there from 0.2.1's server. */
  canUse: z13.boolean().optional(),
  /** Has the laptop got it as it is now? */
  onLaptop: z13.boolean(),
  /** Newest first, for as long as pictures are kept. */
  used: z13.array(z13.object({ at: Instant, minutes: minutes2 }))
});

// src/control-views.ts
import * as z15 from "zod";

// src/words.ts
import * as z14 from "zod";
var Posted = z14.object({
  kind: z14.enum(["comment", "reply", "suggestion", "chat"]),
  author: z14.string().min(1).max(200).nullable(),
  /** The page's own words: "4:12 PM Today". */
  timeShown: z14.string().min(1).max(100).nullable(),
  text: z14.string().min(1).max(5e3)
});
var Panel = z14.discriminatedUnion("state", [
  z14.object({ state: z14.literal("read"), messages: z14.array(Posted).max(300), cutShort: z14.boolean() }),
  z14.object({ state: z14.literal("shut") }),
  z14.object({ state: z14.literal("unreadable") })
]);
var PageWords = z14.object({ pictureId: Id, comments: Panel, chat: Panel });
var mostWordsBytes = 4e5;
var seen2 = { deviceId: Id, pictureIds: z14.array(Id).min(1), first: Instant, last: Instant };
var FoundMessage = z14.discriminatedUnion("from", [
  z14.object({
    ...seen2,
    from: z14.literal("page"),
    message: Posted,
    /** Most on show at once: the same insult ten times is not one insult. */
    copies: z14.number().int().min(1),
    /** A later reading did not show it. Never say "deleted": it may only have scrolled away. */
    noLongerOnPage: z14.boolean()
  }),
  /** Read out of the picture because the page's words failed. We cannot tell who wrote it. */
  z14.object({ ...seen2, from: z14.literal("picture"), line: ShortText })
]);
var PageMessages = z14.object({
  page: Page,
  messages: z14.array(FoundMessage),
  /** Pictures of this page whose words failed, or were never sent. More than none must be shown, even with no messages. */
  notRead: Count
});
var Mark = z14.object({
  pictureId: Id,
  because: z14.discriminatedUnion("kind", [
    z14.object({ kind: z14.literal("listed-word"), word: ShortText, message: Posted }),
    z14.object({ kind: z14.literal("new-name"), name: ShortText }),
    z14.object({ kind: z14.literal("new-site"), site: ShortText })
  ])
});
var ReasonKind = z14.enum(["pages-match-topic", "returned-to-schoolwork", "opened-from-school-page", "no-school-page", "no-page-matches-topic"]);
var Reason = z14.object({
  kind: ReasonKind,
  /** The sentence shown: "Went back to the Vikings report twice". */
  text: ShortText,
  pictureIds: z14.array(Id).min(1)
});
var pointsTo = (kind) => kind === "no-school-page" || kind === "no-page-matches-topic" ? "own-interest" : "school";
var Suggestion = z14.object({
  deviceId: Id,
  from: Instant,
  to: Instant,
  says: z14.enum(["school", "own-interest", "changed-part-way", "cannot-tell"]),
  /** For 'changed-part-way' only. */
  changedAt: Instant.nullable(),
  pictures: Count,
  reasons: z14.array(Reason).max(10),
  /** One plain sentence on why it could or could not suggest anything. */
  because: ShortText
}).refine(forwards2, "Must end after it starts").superRefine((s, ctx) => {
  const wrong = (message) => {
    ctx.addIssue({ code: "custom", message });
  };
  const kinds = (side) => new Set(s.reasons.filter((r) => pointsTo(r.kind) === side).map((r) => r.kind)).size;
  if (s.says === "changed-part-way" !== (s.changedAt !== null)) wrong("changedAt goes with changed-part-way only");
  if (s.changedAt !== null && !(Date.parse(s.from) < Date.parse(s.changedAt) && Date.parse(s.changedAt) < Date.parse(s.to))) wrong("changedAt must be inside");
  if (s.says === "cannot-tell") return;
  if (s.pictures < 5) wrong("Five pictures are needed");
  const agree = s.says === "school" ? kinds("school") >= 2 && kinds("own-interest") === 0 : kinds("own-interest") >= 2 && (s.says === "changed-part-way" || kinds("school") === 0);
  if (!agree) wrong("Two kinds of reason must agree");
});
var FamilyWords = z14.object({
  /** Marked in messages. "*" is any one word. */
  marked: z14.array(ShortText).max(500),
  /** From the school's note this term. */
  topics: z14.array(ShortText).max(60)
});
var Searched = z14.object({ by: ShortText, at: Instant, words: ShortText });
var SearchResult = z14.object({
  found: z14.array(z14.object({ pictureId: Id, localDate: LocalDate, foundIn: z14.enum(["page-name", "message", "picture"]), line: ShortText })),
  more: z14.boolean(),
  /** Pictures nobody has read the words of. Must be shown beside the result: not found is not "it was never there". */
  notRead: Count
});
var Trouble = z14.enum(["someone-was-horrible", "saw-something-upsetting", "asked-for-photo-or-secret", "did-something-i-regret", "something-else"]);
var Flag = z14.object({
  id: Id,
  deviceId: Id,
  at: Instant,
  pictureId: Id.nullable(),
  raised: z14.discriminatedUnion("who", [z14.object({ who: z14.literal("child"), what: Trouble }), z14.object({ who: z14.literal("parent"), by: ShortText, words: ShortText })]),
  /** Until a parent opens it, tell the child to go and find someone. */
  seen: z14.object({ by: ShortText, at: Instant }).nullable()
});

// src/control-views.ts
var lookOrder = ["flag", "messages", "said-school", "nobody-said", "new", "at-random", "the-rest"];
var LookRow = z15.object({ kind: z15.enum(lookOrder), why: ShortText, deviceId: Id, from: Instant, to: Instant, pictureIds: z15.array(Id) });
var DayNotes = z15.object({
  localDate: LocalDate,
  claims: z15.array(Claim.safeExtend({ deviceId: Id })),
  answers: z15.array(Answer),
  corrections: z15.array(Correction),
  counted: z15.array(Counted.extend({ deviceId: Id })),
  messages: z15.array(PageMessages),
  marks: z15.array(Mark),
  suggestions: z15.array(Suggestion),
  flags: z15.array(Flag),
  toLookAt: z15.array(LookRow),
  /** "3 more, not shown here." Must be put on the page. */
  notShown: z15.array(z15.object({ kind: z15.enum(lookOrder), rows: Count })),
  /** Has a computer read the words in the pictures? Must be shown: a picture nobody has read is not an empty one. */
  reading: z15.object({ on: z15.boolean(), notReadYet: Count, couldNotRead: Count }),
  words: FamilyWords,
  /** Made on this day, whatever day they looked through. Not there from a server before 0.3. */
  searches: z15.array(Searched).optional(),
  /** The parents have messages off for this child, so none were copied or read, as agreed. Not there otherwise. */
  messagesOff: z15.boolean().optional(),
  /** Pictures a parent has opened, by any parent's own tap, never by whom or when. The page fetches many by itself, and those do not count. Not there from a server before 0.2 was finished. */
  opened: z15.array(Id).optional(),
  /** What the parents had chosen for sites on no list on this day. Not there if they had chosen nothing, or from a server before 0.2.2. */
  unlistedAfter: z15.enum(["uses-fun", "stays-free"]).optional(),
  /** Parents who have looked at this day, by name and no more: never when, or how often. A child is not told who has not. Not there from a server before 0.2.2. */
  lookedBy: z15.array(ShortText).optional()
});
var ChildControl = z15.object({
  childId: Id,
  /** The day of play now. */
  day: LocalDate,
  /** Today's and perhaps tomorrow's. Empty until a parent saves some, and then nothing is timed or stopped. */
  rules: z15.array(Rules).max(2),
  used: Used,
  orders: z15.array(z15.object({ order: Order, laptops: z15.array(z15.object({ deviceId: Id, arrival: Arrival })) })),
  /** Taken back while some laptop had it, or may have, and not heard of there yet. Not there if there are none, or from a server before 0.3. */
  takenBack: z15.array(z15.object({ order: Order, by: ShortText, waiting: z15.array(Id).min(1) })).optional(),
  /** Unanswered, then today's answered ones. */
  asks: z15.array(z15.object({ ask: Ask, deviceId: Id, answer: AskAnswer.nullable() })),
  unseenFlags: z15.array(Flag),
  laptops: z15.array(z15.object({
    deviceId: Id,
    /** false for 0.1. Say so: it takes pictures and does nothing else. */
    canObey: z15.boolean(),
    /** What it said last. 0 is none. Refused is also why home holds the newest back from it: see new-limits.ts. */
    rulesVersion: Count,
    rulesRefused: ShortText.nullable(),
    lastCheckIn: Instant.nullable(),
    /** One-time codes for when it is away. Not there from a server that has none. */
    codes: CodeView.optional()
  }))
});

// src/routes.ts
var Nothing = z16.object({});
var knows = z16.array(ShortText).max(200).optional();
var route = (caller, input, output) => ({ caller, input, output });
var PressInput = z16.discriminatedUnion("kind", [
  z16.object({ kind: z16.literal("give"), minutes: z16.number().int().min(1).max(240) }),
  /** 0 is now. Ends after forMinutes, or at 04:00 if null. */
  z16.object({ kind: z16.literal("stop-fun"), inMinutes: z16.number().int().min(0).max(60), forMinutes: z16.number().int().min(1).max(1440).nullable() }),
  z16.object({ kind: z16.literal("fun-until"), to: Instant }),
  z16.object({ kind: z16.literal("open-site"), site: Site, as: SiteKind.extract(["school", "neutral", "either", "play", "just-play"]), to: Instant })
]);
var added = {
  /**
   * Apart from the heartbeat, so that no fault here can stop an update. The server may hold the reply for waitSeconds and
   * answers at once if there is news. Never add what is on screen now.
   */
  checkIn: route(
    "laptop",
    z16.object({
      waitSeconds: z16.number().int().min(0).max(25).default(0),
      /** The newest held, 0 for none. */
      rulesVersion: Count,
      /** Why the newest from home were not believed. */
      rulesRefused: ShortText.nullable(),
      done: z16.array(OrderAnswer).max(200),
      /** The version of the one-time codes it holds, 0 for none. Left out by a laptop that knows nothing of them. */
      codes: Count.optional(),
      knows
    }),
    z16.object({
      serverTime: Instant,
      /** The newest there is for this laptop, 0 for none. If it is higher than the laptop's, call myRules. */
      rulesVersion: Count,
      /** All that still matter, never only the new ones. */
      orders: z16.array(Order),
      /** Today and yesterday. */
      used: z16.array(Used),
      /** The last seven days'. */
      askAnswers: z16.array(AskAnswer),
      /** Fun time a parent gave back today for today. It is no order, as the day is only added up again, so without this the child would not hear of it. No site and no reason. One we cannot read must not cost us the rest. Not there if there is none, or from a server before 0.2.2. */
      gaveBack: z16.array(z16.object({ id: Id, by: ShortText, minutes: z16.number().int().min(1), day: LocalDate })).optional().catch(void 0),
      /** Only if the laptop holds another version. One we cannot read must not cost us the rest. */
      codes: CodeSetting.optional().catch(void 0)
    })
  ),
  /** On its own, so that rules a laptop cannot read never stop an order reaching it. Empty: no parent has saved any that it knows how to keep. */
  myRules: route("laptop", z16.object({ knows }), z16.object({ rules: z16.array(Rules).max(2) })),
  /**
   * The reply has every day these fall on, and already counts them. Save it and drop them in one step, or a minute is counted
   * twice or not at all. No limit on days: after a fortnight away there are many, and a refusal would block the queue for ever.
   */
  sendCounted: route("laptop", z16.object({ minutes: z16.array(Counted).min(1).max(500) }), z16.object({ used: z16.array(Used) })),
  sendClaims: route("laptop", z16.object({ claims: z16.array(Claim).min(1).max(100) }), Nothing),
  /** One-time codes used while away. Each becomes an order under its own id, so the next check-in has it. */
  sendCodes: route("laptop", z16.object({ codes: z16.array(UsedCode).min(1).max(100) }), Nothing),
  ask: route("laptop", Ask, Nothing),
  sendPageWords: route("laptop", z16.object({ pages: z16.array(PageWords).min(1).max(8) }), Nothing),
  /** "We have told them" may be shown only once this has answered. */
  raiseFlag: route("laptop", z16.object({ id: Id, at: Instant, pictureId: Id.nullable(), what: Trouble }), Nothing),
  myNotes: route("laptop", z16.object({ localDate: LocalDate.nullable() }), DayNotes),
  control: route("parent", Nothing, z16.object({
    serverTime: Instant,
    children: z16.array(ChildControl),
    /** Has the household turned searching on? Not there from a server before 0.3. */
    maySearch: z16.boolean().optional()
  })),
  /** The page makes the id at the tap and keeps it when it tries again. */
  press: route("parent", z16.object({ childId: Id, id: Id, press: PressInput }), Nothing),
  takeBack: route("parent", z16.object({ childId: Id, orderId: Id }), Nothing),
  /** One-time codes for one laptop. The secret comes back once, when it is made, and never again. */
  setCodes: route("parent", z16.object({ deviceId: Id, change: CodeChange }), z16.object({ secret: CodeSecret.nullable() })),
  answerAsk: route("parent", AskAnswerInput, AskAnswer),
  /** 'conflict' if somebody has saved since `basedOn`. From tomorrow unless a parent says today. */
  saveRules: route("parent", z16.object({
    childId: Id,
    basedOn: Count,
    from: z16.enum(["today", "tomorrow"]),
    draft: RulesDraft,
    /** Only with a draft for today, while others wait for tomorrow: what is to wait in their place. Both are saved or neither, and the reply is this one. */
    tomorrow: RulesDraft.optional()
  }), Rules),
  notes: route("parent", z16.object({ childId: Id, localDate: LocalDate.nullable() }), DayNotes),
  answer: route("parent", AnswerInput, Answer),
  correct: route("parent", CorrectionInput, Correction),
  /** 'conflict' if the lists are no longer what this parent was looking at. A page from before 0.3 does not say. */
  saveWords: route("parent", FamilyWords.extend({ basedOn: FamilyWords.optional() }), Nothing),
  /** Every day still held. 'not-found' unless the household has turned it on. */
  search: route("parent", z16.object({ childId: Id, words: ShortText }), SearchResult),
  /** A parent tapped it open, or stopped on it. Kept with the picture and gone with it. */
  openedPicture: route("parent", z16.object({ pictureId: Id }), Nothing),
  flagPicture: route("parent", z16.object({ id: Id, childId: Id, pictureId: Id, words: ShortText }), Nothing),
  sawFlag: route("parent", z16.object({ childId: Id, flagId: Id }), Nothing)
};
var addedBodyLimits = {
  "/api/checkIn": 6e4,
  "/api/sendCounted": 2e5,
  "/api/sendClaims": 4e5,
  "/api/sendPageWords": mostWordsBytes,
  "/api/saveRules": 4e6,
  "/api/saveWords": 2e6
};
if (Object.values(addedBodyLimits).some((most) => most > limits.bodyBytes)) throw new Error("Bigger than the proxy in front lets through");

// src/views.ts
import * as z17 from "zod";
var Kept = z17.object({
  keepId: Id,
  by: ShortText,
  keptAt: Instant,
  /** null if they gave no reason. */
  note: ShortText.nullable(),
  /** A parent who asked for it to be kept longer, and one who would let it go. It takes both parents to end it early. */
  extendedBy: ShortText.nullable(),
  letGoBy: ShortText.nullable(),
  /** The first and the last moment held, and how many pictures are there now. */
  from: Instant,
  to: Instant,
  pictures: Count,
  /** When a parent has promised to look again, and when they are deleted if nobody does. */
  reviewOn: LocalDate,
  goesOn: LocalDate
});
var DayView = z17.object({
  childName: ShortText,
  localDate: LocalDate,
  today: LocalDate,
  /** Days that still hold something, newest first. */
  days: z17.array(LocalDate),
  timeZone: z17.string(),
  keptDays: Count,
  /** Apart, because two laptops can be on at once. Oldest first within each. */
  laptops: z17.array(z17.object({ deviceId: Id, name: ShortText, minutes: z17.array(Minute), gaps: z17.array(ShownGap) })),
  /** Everything kept for this child, whichever day it is. Left out by an older server. */
  kept: z17.array(Kept).optional(),
  /** Some pictures are locked away. Nothing else about them, not even how many. Left out by an older server. */
  putAway: z17.boolean().optional(),
  /** That day's calls, and each time the child said that one upset them. All left out by an older server. */
  calls: z17.array(CallView).optional(),
  tells: z17.array(TellView).optional(),
  callRules: CallRules.nullable().optional(),
  /** Have the parents turned messages on for this child? Left out by a server that cannot say. */
  copyMessages: z17.boolean().optional(),
  /** What the child's pages say about somebody else to talk to: help-line.ts. Left out by an older server. */
  helpLine: ShortText.optional()
});
var LaptopView = z17.object({
  deviceId: Id,
  name: ShortText,
  /** When it first joined. One that nobody remembers joining should be cut off. Left out by an older server. */
  joinedAt: Instant.optional(),
  /** The version running when last heard from. */
  version: Version,
  /** null until the first heartbeat. Silence is the main sign that something has stopped. */
  lastHeardAt: Instant.nullable(),
  lastPictureAt: Instant.nullable(),
  waiting: Count,
  picturesFailing: z17.boolean(),
  /** Left out until the laptop has said. */
  chrome: z17.object({ version: z17.string(), firstSeen: Instant }).optional(),
  /** False for a version that cannot tell of calls or limit them. Left out by an older server. */
  watchesCalls: z17.boolean().optional()
});
var Overview = z17.object({
  serverTime: Instant,
  /** The newest that any child's laptops are offered. Only for a page or a server from before each child had their own. */
  newestVersion: Version.nullable(),
  /** The parent who is signed in here. Missing from an older server, which does not say. */
  you: ShortText.optional(),
  children: z17.array(z17.object({
    childId: Id,
    name: ShortText,
    laptops: z17.array(LaptopView),
    /** What this child's laptops are offered, null for nothing. Left out by an older server. */
    newestVersion: Version.nullable().optional(),
    /** Only what no parent has said they have seen. Left out by an older server. */
    calls: z17.array(CallView).optional(),
    tells: z17.array(TellView).optional(),
    callRules: CallRules.nullable().optional()
  })),
  /**
   * Once for each press of "Lock this away". Never the title, nor when it was on screen. Left out by an older server.
   * The addresses are for parents only: without them nobody could report one, or have it pictured again.
   */
  lockedAway: z17.array(z17.object({ childId: Id, at: Instant, by: ShortText, pictures: Count, addresses: z17.array(z17.string()) })).optional(),
  /** Pages that home keeps no new picture of since a lock. Left out by an older server. */
  notPictured: z17.array(z17.object({ childId: Id, address: z17.string() })).optional(),
  /** Soon there will be no room for pictures. Left out by an older server. */
  homeNearlyFull: z17.boolean().optional()
});

// src/api.ts
var Nothing2 = z18.object({});
var route2 = (caller, input, output) => ({ caller, input, output });
var whichDay = LocalDate.nullable();
var routes = {
  pair: route2("anyone", PairRequest, PairReply),
  /** The server answers by setting a session cookie: HttpOnly, Secure, SameSite=Strict. */
  signIn: route2("anyone", z18.object({ name: ShortText, passphrase: z18.string().min(1).max(500) }), z18.object({ name: ShortText })),
  heartbeat: route2("laptop", Heartbeat, HeartbeatReply),
  /**
   * The server checks each page with mayPicture() again. One that fails is stored as not pictured and the answer is still
   * success: an error would make an older laptop send it for ever. An id seen before from this laptop is also a success.
   * A minute from a time that has not come yet, because the laptop's clock was wrong, is a 'conflict': it is good, but too early.
   */
  sendMinute: route2("laptop", MinuteUpload, Nothing2),
  sendGaps: route2("laptop", z18.object({ gaps: z18.array(Gap).min(1).max(500) }), Nothing2),
  /** Which service and when. It comes again, with the same id, as a call goes on. */
  sendCalls: route2("laptop", z18.object({ calls: z18.array(CallSeen).min(1).max(50) }), Nothing2),
  /** The child pressed "Something on a call upset me". Sent until it gets here: this must not be lost. */
  tell: route2("laptop", Tell, Nothing2),
  /** This laptop's own child only. */
  myDay: route2("laptop", z18.object({ localDate: whichDay }), DayView),
  overview: route2("parent", Nothing2, Overview),
  /** Works once and lasts minutes. */
  makePairingCode: route2("parent", z18.object({ childId: Id }), z18.object({ code: PairingCode, expiresAt: Instant })),
  /** Lost or stolen. Its token stops at once. Its pictures stay until their days are up. Only a new code brings it back. */
  removeLaptop: route2("parent", z18.object({ deviceId: Id }), Nothing2),
  day: route2("parent", z18.object({ childId: Id, localDate: whichDay }), DayView),
  /**
   * Holds this picture past its days, with all of that child's from ten minutes before to five after, whichever laptop. null
   * looks again in two weeks; ninety days is the most. 'not-found' if the picture has been deleted: nothing is kept then.
   * The page makes keepId once for each press, so sending it twice keeps it once.
   */
  keepPicture: route2("parent", z18.object({ keepId: Id, pictureId: Id, note: ShortText.nullable(), reviewOn: LocalDate.nullable() }), Kept),
  /** Later only, and ninety days from today at most. Either parent may. */
  keepLonger: route2("parent", z18.object({ keepId: Id, reviewOn: LocalDate }), Kept),
  /** Over only once both parents have said so. Until then it stays, and `over` is false. */
  letGo: route2("parent", z18.object({ keepId: Id }), z18.object({ over: z18.boolean() })),
  /**
   * For a sexual or naked picture of anyone under 18. Takes every copy of the same page from the same sitting as well. After
   * this no call gives anybody the pictures or the title, and there is no call that undoes it. `others` counts the pictures of
   * the same page at other times, on any of the children's laptops, so that a parent can lock those too without a look.
   */
  lockPictures: route2("parent", z18.object({ pictureIds: z18.array(Id).min(1).max(limits.picturesInAMinute) }), z18.object({
    pressId: Id,
    pictures: Count,
    others: z18.array(z18.object({ child: ShortText, laptop: ShortText, date: LocalDate, pictures: Count }))
  })),
  lockOthers: route2("parent", z18.object({ pressId: Id }), z18.object({ pictures: Count })),
  /** After a lock home keeps no new picture of that page for that child, until this. Only for what is taken from now on. */
  pictureAgain: route2("parent", z18.object({ childId: Id, address: z18.string().max(2e3) }), Nothing2),
  /** null takes every limit away. Reaches the laptop with its next heartbeat. */
  saveCallRules: route2("parent", z18.object({ childId: Id, rules: CallRules.nullable() }), Nothing2),
  /** Calls and tells alike, by their ids. The child sees who. */
  sawCalls: route2("parent", z18.object({ childId: Id, ids: z18.array(Id).min(1).max(500) }), Nothing2),
  signOut: route2("parent", Nothing2, Nothing2),
  /** Everything from 0.2 on is in routes.ts, under the same rules. */
  ...added
};
var PictureSize = z18.enum(["full", "small"]);
var statuses = { "bad-request": 400, unauthorised: 401, forbidden: 403, "not-found": 404, conflict: 409, "too-many": 429, internal: 500 };
var ErrorBody = z18.object({
  error: z18.object({ code: z18.enum(Object.keys(statuses)), message: z18.string() })
});

// <stdin>
var replies = Object.fromEntries(Object.entries({ ...routes, ...added }).filter(([name, r]) => r.caller === "laptop" || name === "pair").map(([name, r]) => [name, r.output]));
export {
  replies
};
