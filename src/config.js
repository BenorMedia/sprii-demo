/* Static defaults. The Portal ID is fixed per Sprii's HubSpot account; the Form ID
   comes from the Webflow page (data-form-id), so marketing can swap forms without code. */
export const DEFAULTS = {
  portalId: "25045833", // Sprii HubSpot account (EU)
  region: "eu1",
  formTitle: "",
  formText: "",
  ctaLabel: "Create my free preview",
  // Three checks above the email field, image + text below (same copy as the "See your brand in Sprii" hero)
  checks: ["Share your brand", "We build your preview", "See it in action"],
  brandsImage: "https://cdn.prod.website-files.com/64c4583d534786a27503b22d/6a06eab51f0b2befbb966790_82d5af53b7961594edb9b8a6145b4643_Screenshot%202026-05-15%20at%2011.41.39.avif",
  brandsCount: "235 brands",
  brandsText: " received their Sprii Preview this month",
  emailPlaceholder: "Your work email",
  emailError: "Please use a work email (no free or disposable email addresses).",
  // Same blocked-domain list sprii.io already uses on the "See your brand in Sprii" form
  disposableUrl: "https://cdn.prod.website-files.com/64c4583d534786a27503b22d/6a0af76044b73e075ec1a315_emails.txt"
};
