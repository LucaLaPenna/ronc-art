# Friends preview on Netlify

This is a temporary, unlisted review deployment, not the public launch. No DNS or AWS changes are needed.

1. Sign in to Netlify and select **Add new project** then **Import an existing project**.
2. Choose GitHub, authorise access to the private `LucaLaPenna/ronc-art` repository, and select it.
3. For initial review choose branch `preview/netlify-friends`. Netlify reads `netlify.toml` for `npm run build`, publish directory `dist`, and Node 22.23.5.
4. Before deploying, verify environment variables: `PUBLIC_RELEASE_MODE=preview` and `PUBLIC_ENQUIRIES_ENABLED=false`. Do not enable production mode or enquiry delivery.
5. Deploy and verify the `*.netlify.app` URL on a phone. Share that URL privately with reviewers.

The preview adds `X-Robots-Tag: noindex, nofollow, noarchive` to responses and Astro also emits a noindex meta tag. **This is not access control.** Anyone with the URL can view it. Do not publish confidential content, private customer information, or unapproved photographs. Use Netlify's actual access protection settings if password access is required, subject to plan availability.

The contact form is a demonstration only. It does not send email. Reviewers should not enter real personal information in the form. Illustrative project images are not claims of completed work, and genuine reviews must be supplied before launch.

Before sharing, check the homepage, project carousel, comparison slider, postcode checker, map, contact preview message, service pages, keyboard navigation, and mobile overflow. Check the deployed response for the X-Robots-Tag header.

For future updates, Netlify can rebuild automatically when commits reach the selected branch. Switch to `main` only after deciding how to manage preview versus production releases. Do not connect the live domain during this review.

To stop sharing, disable or delete the Netlify site. No Netlify account or deployment has been created by this repository change.
