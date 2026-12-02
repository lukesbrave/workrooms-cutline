// Cutline Review: Cutline (BraveBrand's video editor) inside Workrooms.
// Cutline runs on Brave-HQ and is published at https://cutline.bravebrand.com behind Cloudflare Access (email login).
// The plugin shows that site in Workrooms' embedded browser, which keeps its own login: sign in once and it stays.
// A page in the left rail opens Cutline; Cutline links posted in a conversation open it in a panel beside the chat.

export const inject = ["react", "pages", "panels"];

const BASE = "https://cutline.bravebrand.com";
const LINK = /^https:\/\/cutline\.bravebrand\.com(\/|$|#|\?)/;
const STORAGE = "cutline";

export function apply(ctx) {
  const React = ctx.react;
  const h = React.createElement;
  // The embedded browser exists only in the macOS desktop app. The host wraps a service's functions each time they are
  // read, so the View component is taken once here: read on every render it would be a new component and remount.
  const browser = ctx.browser || ctx.reflect.get("browser");
  const available = !!(browser && browser.available);
  const View = available ? browser.View : null;

  function Cutline({ url }) {
    if (View) {
      // The browser view grows to fill a flex column, so every box down to it is one, with a height to fill.
      return h(
        "div",
        { style: { flex: 1, height: "100%", minHeight: 0, minWidth: 0, width: "100%", display: "flex", flexDirection: "column" } },
        h(View, { url, storage: STORAGE, label: "Cutline" }),
      );
    }
    return h(
      "div",
      { style: { padding: "var(--space-panel-inset)" } },
      h("p", null, "Cutline opens inside Workrooms only in the Mac desktop app."),
      h("p", null, h("a", { href: url, target: "_blank", rel: "noreferrer" }, "Open Cutline in your browser")),
    );
  }

  // Tabler "movie" (outline), the icon set Buzz uses for its own navigation.
  const ICON =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8a8f98" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12"/>' +
        '<path d="M8 4l0 16"/><path d="M16 4l0 16"/><path d="M4 8l4 0"/><path d="M4 16l4 0"/>' +
        '<path d="M4 12l16 0"/><path d="M16 8l4 0"/><path d="M16 16l4 0"/></svg>',
    );

  // The entry in the far-left rail, beside Buzz's own destinations.
  ctx.pages.register({
    id: "review",
    title: "Cutline",
    primary: true,
    placement: "dock",
    // The whole content area, edge to edge, rather than a centred reading column.
    layout: "workspace",
    // Keep the Messages sidebar beside Cutline, so a conversation is a click away.
    conversationNavigation: true,
    icon: ICON,
    component: function CutlinePage() {
      return h(Cutline, { url: `${BASE}/` });
    },
  });

  /** A button in every conversation's header: Cutline opens in the side column, the chat stays open beside it. */
  function Launcher({ toggle, pressed }) {
    return h(
      "button",
      {
        type: "button",
        title: "Cutline",
        "aria-label": "Open Cutline beside this conversation",
        "aria-expanded": pressed,
        onClick: (e) => {
          e.currentTarget.focus();
          toggle(`${BASE}/`);
        },
        style: {
          display: "inline-grid",
          placeItems: "center",
          width: 28,
          height: 28,
          padding: 0,
          border: 0,
          borderRadius: 6,
          cursor: "pointer",
          background: pressed ? "var(--surface-hover, rgba(127,127,127,0.18))" : "transparent",
        },
      },
      h("img", { src: ICON, alt: "", width: 16, height: 16, style: { display: "block" } }),
    );
  }

  // Cutline beside a conversation: from the header button, or from a Cutline link in a message (an edit, an export).
  ctx.panels.register({
    id: "cutline",
    title: "Cutline",
    matches: (target) => typeof target === "string" && LINK.test(target),
    channelLauncher: Launcher,
    channelPlacement: "side",
    keepOpen: true,
    component: function CutlinePanel({ target }) {
      if (typeof ctx.panels.useTabTitle === "function") ctx.panels.useTabTitle("Cutline");
      return h(Cutline, { url: typeof target === "string" && LINK.test(target) ? target : `${BASE}/` });
    },
  });
}
