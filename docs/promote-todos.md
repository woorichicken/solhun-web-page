# SEO release follow-up · 2026-12-17

These tasks require the approved production release or access to existing search/analytics accounts. The feature PR does not change those accounts.

- [ ] Approve and merge the SEO PR; confirm the Vercel deployment SHA. Check the production HTML, sitemap (22 URLs), per-page Open Graph/Twitter and client chunks (`download_click`, `solhun-icon.png`).
- [ ] Read GSC's exact `https://climanager.solhun.com/` property, or filter the `solhun.com` domain property to that hostname. Export the 28-day pre-release click/impression baseline. Existing service-account access does not expose this property; unavailable does not mean zero.
- [ ] After release, submit the live sitemap only if missing or failed in Google/Naver. Reuse ownership verification where possible; complete login, 2FA and CAPTCHA personally. Do not replace the existing Naver verification token without checking the account.
- [ ] In the existing GA4 web stream, check Enhanced Measurement page-view settings. Manual SPA page views are sent by the site; disable history-based automatic page views if enabled, then confirm exactly one `page_view` per initial load and navigation. `send_page_view:false` alone does not disable history-based Enhanced Measurement (https://developers.google.com/analytics/devguides/collection/ga4/views).
- [ ] Verify live `download_click` arrival and preserved UTM attribution in GA4, then designate the event as a key event if desired. A click is not an installed application. Mocked browser dispatch tests do not prove GA4 ingestion.
- [ ] Check old `www.solhun.com/docs` links and their redirect chain in the portfolio project; ordinary HTTP audit returned 403. Do not assume the old domain passes link equity.
- [ ] Compare completed 28-day GSC windows at D+30 and D+92; +1,000% means 11× clicks, not 11× pages. With a zero baseline report absolute growth, not a percentage.
