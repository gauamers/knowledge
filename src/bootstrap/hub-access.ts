const HUB_API_URL = "https://br-wild-sun-bmuy3nn2-hubapi.compute.c-18.us-east-1.aws.neon.tech";
const HUB_SESSION_KEY = "southstar_hub_session";
const HUB_SITE_ORIGIN = "https://southstabr.github.io";
const PRODUCT_CODE = "DICTIONARY";
let gateVisible = false;

interface HubSystem {
  code: string;
  name?: string;
}
interface HubProfile {
  access?: { status?: string; validUntil?: string | null };
  systems?: HubSystem[];
}
interface HubErrorPayload {
  message?: string;
}
class HubAccessError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "HubAccessError";
    this.status = status;
  }
}

const gateStyles = `
.hub-membership-gate{position:relative;display:grid;min-height:100svh;place-items:center;padding:28px 20px;background:radial-gradient(ellipse at 75% 15%,rgba(227,163,189,.09),transparent 36%),#11100f;color:#f0e9e5;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.hub-membership-card{width:min(100%,560px);padding:clamp(24px,5vw,44px);border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.025);box-shadow:0 28px 90px rgba(0,0,0,.25)}
.hub-membership-kicker{color:#bba6ad;font:9px ui-monospace,monospace;letter-spacing:.16em}
.hub-membership-card h1{margin:22px 0 12px;font-family:Georgia,serif;font-size:clamp(34px,6vw,53px);font-weight:400;letter-spacing:-.045em;line-height:1.08}
.hub-membership-card p{max-width:430px;color:#b9b1ad;font-size:13px;line-height:1.8}
.hub-membership-status{display:flex;align-items:center;gap:9px;margin:21px 0;padding-top:16px;border-top:1px solid rgba(255,255,255,.09);color:#9c918d;font:9px ui-monospace,monospace;letter-spacing:.06em}
.hub-membership-status::before{width:6px;height:6px;border-radius:50%;background:#d6b28a;content:""}
.hub-membership-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:25px}
.hub-membership-actions a,.hub-membership-actions button{display:inline-flex;min-height:44px;align-items:center;justify-content:center;padding:0 16px;border:1px solid #ded7d4;background:#e8e0dd;color:#151313;font:700 10px system-ui;cursor:pointer;text-decoration:none}
.hub-membership-actions .secondary{border-color:rgba(255,255,255,.2);background:transparent;color:#e7dfdc}
`;

function ensureStyles(): void {
  if (document.getElementById("hub-membership-gate-styles")) return;
  const style = document.createElement("style");
  style.id = "hub-membership-gate-styles";
  style.textContent = gateStyles;
  document.head.append(style);
}

function renderGate(
  root: HTMLElement,
  title: string,
  description: string,
  status: string,
  actionUrl: string,
  actionLabel: string,
): void {
  if (gateVisible) return;
  gateVisible = true;
  ensureStyles();
  root.replaceChildren();

  const screen = document.createElement("section");
  screen.className = "hub-membership-gate";
  const card = document.createElement("div");
  card.className = "hub-membership-card";
  const kicker = document.createElement("span");
  kicker.className = "hub-membership-kicker";
  kicker.textContent = "SOUTHSTAR HUB / ACCESS CONTROL";
  const heading = document.createElement("h1");
  heading.textContent = title;
  const copy = document.createElement("p");
  copy.textContent = description;
  const state = document.createElement("div");
  state.className = "hub-membership-status";
  state.textContent = status;
  const actions = document.createElement("div");
  actions.className = "hub-membership-actions";

  const hubLink = document.createElement("a");
  hubLink.href = actionUrl;
  hubLink.textContent = actionLabel;
  actions.append(hubLink);

  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "secondary";
  retry.textContent = "Try again";
  retry.addEventListener("click", () => window.location.reload());
  actions.append(retry);

  card.append(kicker, heading, copy, state, actions);
  screen.append(card);
  root.append(screen);
  document.documentElement.classList.remove("is-booting");
  document.getElementById("boot-layer")?.remove();
  window.__LEXORA_BOOT_FAILED = true;
  window.__LEXORA_BOOT_COMPLETED = true;
}
interface HubAccessDecision {
  authorized: boolean;
  reason?: "membership_active" | "login_required" | "payment_required" | "invalid_system";
  message?: string;
  redirectUrl?: string;
  system?: HubSystem;
  validUntil?: string;
}

class HubAccessRequestError extends Error {}

function safeHubDestination(rawUrl: string | undefined, fallbackPath: "/account/" | "/renewal/"): string {
  try {
    const destination = new URL(rawUrl || fallbackPath, HUB_SITE_ORIGIN);
    if (destination.origin !== HUB_SITE_ORIGIN ||
        (destination.pathname !== "/account/" && destination.pathname !== "/renewal/")) {
      return new URL(fallbackPath, HUB_SITE_ORIGIN).href;
    }
    return destination.href;
  } catch {
    return new URL(fallbackPath, HUB_SITE_ORIGIN).href;
  }
}

async function requestHubDecision(): Promise<HubAccessDecision> {
  const token = sessionStorage.getItem(HUB_SESSION_KEY);
  const headers = new Headers({ "Content-Type": "application/json" });
  if (token) headers.set("Authorization", "Bearer " + token);

  const response = await fetch(HUB_API_URL + "/access/check", {
    method: "POST",
    headers,
    body: JSON.stringify({ systemCode: PRODUCT_CODE }),
    mode: "cors",
    cache: "no-store",
    credentials: "omit",
  });

  let data: HubAccessDecision = { authorized: false };
  try {
    data = (await response.json()) as HubAccessDecision;
  } catch {
    throw new HubAccessRequestError("The HUB returned an unreadable access decision.");
  }

  if (response.status === 401 || response.status === 403) return data;
  if (!response.ok) {
    throw new HubAccessRequestError("The HUB could not complete the access check.");
  }
  if (data.authorized !== true) {
    throw new HubAccessRequestError("The HUB did not grant permission to open DICTIONARY.");
  }
  return data;
}

function denyAndRedirect(root: HTMLElement, decision: HubAccessDecision): void {
  const loginRequired = decision.reason === "login_required";
  const target = safeHubDestination(decision.redirectUrl, loginRequired ? "/account/" : "/renewal/");
  const title = "Access denied";
  const description = loginRequired
    ? "Sign in to your SOUTHSTAR HUB account before opening DICTIONARY. This application will not start without HUB authorisation."
    : "Your SOUTHSTAR membership does not currently include active access to DICTIONARY. Renew it in the HUB to continue. Your saved local library has not been changed.";
  const status = loginRequired ? "HUB SIGN-IN REQUIRED" : "MEMBERSHIP RENEWAL REQUIRED";
  const label = loginRequired ? "Sign in at SOUTHSTAR HUB" : "Renew membership at SOUTHSTAR HUB";

  renderGate(root, title, description, status, target, label);
  try {
    window.location.replace(target);
    window.setTimeout(() => {
      if (window.location.origin === HUB_SITE_ORIGIN &&
          window.location.pathname !== new URL(target).pathname &&
          document.visibilityState === "visible") {
        // Navigation did not leave the product page. Keep the explicit denial screen in place.
        const message = loginRequired
          ? "SOUTHSTAR HUB sign-in could not be opened automatically. Use the button below to continue."
          : "SOUTHSTAR HUB renewal could not be opened automatically. Use the button below to continue.";
        const copy = root.querySelector(".hub-membership-card p");
        if (copy) copy.textContent = message;
      }
    }, 1800);
  } catch {
    // The access-denied screen already includes a direct HUB link.
  }
}

function showVerificationFailure(root: HTMLElement): void {
  const target = new URL("/account/", HUB_SITE_ORIGIN).href;
  renderGate(
    root,
    "Access denied",
    "The HUB could not verify your account or membership. DICTIONARY will not start until the central access service confirms permission. Check your connection and try again.",
    "HUB VERIFICATION UNAVAILABLE",
    target,
    "Open SOUTHSTAR HUB",
  );
}

export async function requireDictionaryMembership(root: HTMLElement): Promise<boolean> {
  // Local development and test servers are intentionally exempt. Public hosting is not.
  if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
    return true;
  }

  let decision: HubAccessDecision;
  try {
    decision = await requestHubDecision();
  } catch {
    showVerificationFailure(root);
    return false;
  }

  if (decision.authorized !== true) {
    denyAndRedirect(root, decision);
    return false;
  }

  let busy = false;
  const verifyAgain = async (): Promise<void> => {
    if (busy || gateVisible || document.visibilityState === "hidden") return;
    busy = true;
    try {
      const nextDecision = await requestHubDecision();
      if (nextDecision.authorized !== true) denyAndRedirect(root, nextDecision);
    } catch {
      showVerificationFailure(root);
    } finally {
      busy = false;
    }
  };

  window.setInterval(verifyAgain, 60000);
  window.addEventListener("focus", verifyAgain);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void verifyAgain();
  });
  return true;
}
