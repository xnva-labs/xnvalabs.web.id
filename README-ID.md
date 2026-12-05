# XNVA Labs — consolidated website package

## Included updates
- Seven pages: Home, Founder, Project History, Laboratory, Goals, SmartEyeX V-Beta, Research & Publications.
- English is the default language. Language selector includes Indonesian, Japanese, Chinese, and Korean. The selected language is saved in the browser. Shared navigation, the XNAI guide, main section labels, and the core SmartEyeX V-Beta / Research content have translations; some longer legacy portfolio descriptions and project archive copy remain in English.
- Responsive layouts for mobile, tablet, and desktop.
- XNAI contextual virtual guide on every page, with an automatically displayed greeting panel, page-aware text, speech synthesis on user action, and procedural 3D gestures.
- Actual Sketchfab model embedded on the Laboratory page: `4cb666bedd9d421d80f00618750a470a`. The floating assistant remains a separate procedural character; no claim is made that the Sketchfab mesh itself has been rigged or animated.
- SmartEyeX V-Beta page includes a target countdown for 1 January 2027, concise purpose statement, and summaries of all eight features from the supplied technical document. The date is explicitly identified as a target and may change.
- Research Identity strip and Research page link the two supplied DOI identifiers and the supplied ORCID profile. These are identifiers, not a certification claim.
- Original Google HTML verification and Bing XML verification tokens are retained unchanged. `robots.txt` and `sitemap.xml` include the new pages.
- Basic SEO metadata, canonical URLs, Open Graph metadata, and Netlify headers.

## Deployment
Upload the contents of this folder to the root of the GitHub repository connected to the correct Netlify site. `index.html` must remain at the published root. Netlify should publish `.`.

## Before production launch
1. Preview the Netlify deploy and test all seven pages on mobile and desktop.
2. Confirm the connected Netlify site is the one serving `xnvalabs.web.id`.
3. After deploy, verify `https://xnvalabs.web.id/googled29a2ca0ab2a46b1.html`, `https://xnvalabs.web.id/BingSiteAuth.xml`, `https://xnvalabs.web.id/robots.txt`, and `https://xnvalabs.web.id/sitemap.xml`.
4. Submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools. Search engines determine when URLs are crawled and indexed; instant indexing cannot be guaranteed.
5. If the public beta target changes, update `data-target` and the target date text in `smarteyex.html`, plus the matching date in `scripts/countdown.js`.

## Technical notes
- Three.js loads from jsDelivr; Google Fonts also requires an internet connection.
- The Sketchfab viewer is embedded from the public model URL supplied for XNAI.
- Voice output depends on browser speech-synthesis support and requires a user gesture on browsers that block autoplay.
- Decap CMS remains an optional owner-only workflow and needs repository/provider OAuth configuration before `/admin/` can be used.
