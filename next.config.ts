import type { NextConfig } from "next";

/**
 * THE HOMEPAGE VERSION SWITCH — added 1 December 2026, `docs/PUBLIC-PAGES-PLAN.md` step 36.
 *
 * Two homepages exist and both stay in the repository. `app/page.tsx` plus `components/home/`
 * (sixteen files) is the panel homepage built over steps 14–26. `public/home-v2/` is the owner's
 * standalone static page — plain HTML, CSS and one script, no React, no build step. Which one
 * answers `/` is decided by ONE environment variable, so switching back is a variable and a
 * redeploy rather than a revert.
 *
 *   HOMEPAGE_VERSION=v2   ->  `/` serves `public/home-v2/index.html`
 *   unset, or anything else  ->  `/` serves `app/page.tsx`, exactly as before
 *
 * *** THIS IS READ AT BUILD TIME, NOT PER REQUEST, AND THAT IS THE ONE THING TO KNOW ABOUT IT. ***
 * `next.config.ts` is evaluated by `next build`, and the rewrite list it returns is baked into the
 * routing manifest. By the time a request arrives there is no code left to consult the variable.
 * So changing `HOMEPAGE_VERSION` in the Vercel dashboard does NOTHING on its own — the switch is
 * **change the variable, then redeploy.** A true per-request toggle would need `proxy.ts` (Next 16's
 * replacement for middleware), and this app deliberately has none: `docs/PUBLIC-PAGES-PLAN.md` §7a
 * records the owner's 31 October decision that adding a server-side session layer is its own job.
 * One build-time variable buys the switch without that.
 *
 * *** WHY `beforeFiles` AND NOT A BARE ARRAY. *** When `rewrites()` returns an array, the rewrites
 * run in the `afterFiles` position — step 6 of the routing order in
 * `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/rewrites.md`,
 * AFTER "static files from the public directory, `_next/static` files, and non-dynamic pages are
 * checked/served" at step 5. `app/page.tsx` is a non-dynamic page, so it would win at step 5 and
 * the rewrite would never fire. `beforeFiles` runs at step 4, before the filesystem is consulted,
 * which is the only position that can override a page that exists.
 *
 * *** AND WHY THE PATHS INSIDE `public/home-v2/index.html` ARE ABSOLUTE. *** A rewrite is a proxy:
 * the docs say it "mask[s] the destination path, making it appear the user hasn't changed their
 * location on the site", so the browser's address stays `/`. The source folder's `index.html`
 * references `styles.css`, `app.js`, `favicon.svg` and `assets/*.woff2` RELATIVELY and carries no
 * `<base>`, so served at `/` the browser would ask for `/styles.css` and friends and get four
 * 404s — an unstyled page with no JavaScript. The copy in `public/home-v2/` therefore names them
 * `/home-v2/...` absolutely. `styles.css` needed no edit: its own `url('assets/...woff2')` resolves
 * against the stylesheet's location, which is already `/home-v2/`.
 */
const HOMEPAGE_V2 = process.env.HOMEPAGE_VERSION === 'v2'

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: HOMEPAGE_V2
        ? [{ source: '/', destination: '/home-v2/index.html' }]
        : [],
      afterFiles: [],
      fallback: [],
    }
  },

  /**
   * THE COPY AT ITS OWN ADDRESS IS NOT INDEXED, AND THE HOMEPAGE IS.
   *
   * `public/home-v2/index.html` stays reachable at `/home-v2/index.html` whatever the switch says —
   * a public file is always served by path. With the switch on, that is a SECOND copy of the
   * homepage at a guessable URL, which is a duplicate-content problem for the real `/`. The source
   * folder solved this with `<meta name="robots" content="noindex,nofollow">` in the HTML, which is
   * right for a local preview and wrong for a live front door: it would travel through the rewrite
   * and make the actual homepage invisible to search engines. `app/page.tsx` records that exact
   * failure from step 25, and there is no `app/robots.ts` or `public/robots.txt` in this project to
   * contradict it and nothing that would warn. So the meta tag came out of the copy and the job
   * moved here.
   *
   * *** A HEADER CAN DO THIS AND THE META TAG CANNOT, BECAUSE OF WHERE EACH ONE IS DECIDED. ***
   * Headers are matched at step 1 of the routing order, against the INCOMING request path, before
   * `beforeFiles` rewrites at step 4. A request for `/` has the path `/`, which does not match
   * `/home-v2/:path*`, so it gets no `X-Robots-Tag` — even though the bytes it is served come from
   * that directory. A request for `/home-v2/index.html` does match, and gets it. Verified with
   * `curl -sI` against a production build, not assumed.
   */
  async headers() {
    return [
      {
        source: '/home-v2/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
    ]
  },
};

export default nextConfig;
