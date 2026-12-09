/**
 * The five editable static pages, as they read the day they moved into MySQL.
 *
 * Seed input only, exactly like `data.ts` — `scripts/seed.ts` writes these into
 * `pages` / `page_sections` and nothing else reads them. Once the seed has run,
 * `/admin/pages` is where this text changes; editing it here changes nothing
 * until somebody re-seeds, **and a re-seed discards whatever the client has
 * written**. That is the same bargain the contact block already makes, and it
 * is why the seed says so on the way past.
 *
 * Separate from `data.ts` because that file is one `HomepageData` object and
 * these are not homepage content — they are five documents with their own
 * shape.
 *
 * The bodies are written in the small format `src/lib/content/prose.ts` parses:
 * one paragraph per line, `- ` for a list item, `**bold**` for emphasis, and
 * `{email}`, `{phone}` and `{contact}` for the three links that exist. Every
 * one of these pages printed the company's email address as literal text
 * before this; the tokens are what stops five legal pages going on naming an
 * address that has since been changed in the panel.
 */

export interface SeedPageSection {
  heading: string;
  body: string;
}

export interface SeedPage {
  slug: string;
  title: string;
  /** The lead paragraph. Two of the five have none, which is a finished state. */
  intro?: string;
  sections: SeedPageSection[];
}

/** Written as lines so the source reads the way the stored body does. */
const lines = (...parts: string[]) => parts.join("\n");

export const editablePages: SeedPage[] = [
  {
    slug: "disclaimer",
    title: "Disclaimer",
    intro:
      "Medelis Healthcare operates this website as a pharmaceutical product catalogue and trade enquiry platform. Please read the following before relying on any information published here.",
    sections: [
      {
        heading: "Who This Website Is For",
        body: "This website is intended for distributors, stockists, retail chemists, PCD franchise partners, institutional procurement teams and registered healthcare professionals evaluating our therapeutic ranges. It is not intended for patients or members of the general public seeking treatment information.",
      },
      {
        heading: "Not Medical Advice",
        body: lines(
          "Nothing on this website constitutes medical advice, a diagnosis, or a recommendation for treatment. Composition, dosage form, packing and any indication listed are provided as general reference information for trade identification purposes only.",
          "No content on this website should be used to self-medicate, to change an existing prescription, or in place of consulting a registered medical practitioner.",
        ),
      },
      {
        heading: "Not an Advertisement for Prescription Medicines",
        body: lines(
          "Product listings on this website are catalogue entries for trade enquiry. They are not advertisements for prescription medicines and make no claim of efficacy, comparative superiority, or cure.",
          "Prescription products listed here may only be supplied to registered distributors, stockists and retail pharmacies, and may only be dispensed against a valid prescription issued by a registered medical practitioner.",
        ),
      },
      {
        heading: "Accuracy of Product Information",
        body: lines(
          "Composition, strength, dosage form and pack format are subject to change without prior notice. The pack insert supplied with the product is the authoritative source for its contents and handling. Where this website and the pack insert differ, the pack insert applies.",
          "Product images are representative. Actual pack artwork, batch details and pack sizes may vary.",
        ),
      },
      {
        heading: "Certifications and Accreditations",
        body: "Medelis Healthcare makes no claim to any certification or accreditation except those it holds in its own name and publishes on this website. No certification held by any manufacturer, vendor or third party should be read as belonging to Medelis Healthcare.",
      },
      {
        heading: "Enquiries Are Not Orders",
        body: "Submitting an enquiry through this website does not create a binding order. Rates, minimum order quantities, territory rights and delivery terms are confirmed separately in writing before any commercial commitment is made.",
      },
      {
        heading: "Questions",
        body: "Questions about anything on this page can go to our {contact}.",
      },
    ],
  },

  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    sections: [
      {
        heading: "Information We Collect",
        body: lines(
          "We collect the email addresses of those who communicate with us, aggregate information on which pages visitors access, and information you volunteer directly — such as the details submitted through our enquiry form.",
          "The information we collect is used to improve the content of our website and the quality of our service, and is not shared with or sold to other organisations for commercial purposes, except to respond to an enquiry you have raised, with your permission, or where required by law.",
        ),
      },
      {
        heading: "Enquiry Form Information",
        body: lines(
          "When you submit an enquiry through this website, we ask for information such as your name, firm or agency name, mobile number, email address, city and state, and the molecules or therapeutic ranges you are enquiring about.",
          "This website does not process payments and does not collect billing addresses, card details or any financial information.",
          "- **Name:** used to identify you and address our response correctly.",
          "- **Email:** used to send enquiry confirmations and follow-up communication.",
          "- **Mobile number:** used to contact you regarding rates, availability and order confirmation.",
          "- **City / State:** used to route your enquiry to the correct regional distribution desk.",
        ),
      },
      {
        heading: "Cookies",
        body: "This website may use limited browser storage to remember preferences such as items added to your enquiry cart. This data is stored on your own device and is not transmitted to our servers unless you submit an enquiry.",
      },
      {
        heading: "Data Storage",
        body: "We use third-party hosting providers to run this website. While the hosting provider supplies the underlying infrastructure, Medelis Healthcare retains ownership of and responsibility for any data submitted through our enquiry form. We may disclose personally identifiable information under special circumstances, such as to comply with a legal obligation.",
      },
      {
        heading: "Changes to This Policy",
        body: "Medelis Healthcare may periodically update this Privacy Policy. Material changes will be reflected by updating the date at the top of this page.",
      },
      {
        heading: "Contact",
        body: "For privacy-related questions or requests, write to {email}.",
      },
    ],
  },

  {
    slug: "terms-and-conditions",
    title: "Terms and Conditions",
    sections: [
      {
        heading: "Acceptance of Terms",
        body: "By accessing or using this website, you agree to be bound by these Terms and Conditions. This site is operated by Medelis Healthcare and is intended for use by distributors, stockists, PCD partners and healthcare professionals evaluating our therapeutic ranges.",
      },
      {
        heading: "Use of This Website",
        body: "This website is a product catalogue and enquiry platform. It does not process payments, sales, or checkouts. All product listings are for informational purposes to help distributors identify molecules, compositions and pack formats before raising a commercial enquiry.",
      },
      {
        heading: "Product Information",
        body: "Composition, dosage form and packing details are provided as general reference information and are subject to change without prior notice. Nothing on this website constitutes medical advice, and prescription products listed here may only be dispensed against a valid prescription from a registered medical practitioner.",
      },
      {
        heading: "Enquiries and Commercial Orders",
        body: "Submitting an enquiry through this website does not constitute a binding order. Pricing, minimum order quantities, territory rights and delivery terms are confirmed separately in writing between Medelis Healthcare and the enquiring party before any commercial commitment is made.",
      },
      {
        heading: "Intellectual Property",
        body: "All content on this website, including text, graphics, logos and the composition-strip design, is the property of Medelis Healthcare unless otherwise stated, and may not be reproduced without written permission.",
      },
      {
        heading: "Limitation of Liability",
        body: "Medelis Healthcare makes reasonable efforts to keep information on this website accurate and current, but does not guarantee that all details are free of error at all times. Medelis Healthcare is not liable for any loss arising from reliance on website content in place of a confirmed commercial agreement.",
      },
      {
        heading: "Governing Law",
        body: "These Terms and Conditions are governed by the laws of India, and any disputes arising from the use of this website are subject to the jurisdiction of the courts of Bengaluru, Karnataka.",
      },
      {
        heading: "Changes to These Terms",
        body: "Medelis Healthcare may update these Terms and Conditions from time to time. Continued use of the website after changes are posted constitutes acceptance of the revised terms.",
      },
      {
        heading: "Contact",
        body: "Questions about these Terms and Conditions can be sent to {email}.",
      },
    ],
  },

  {
    slug: "shipping-policy",
    title: "Shipping Policy",
    intro:
      "At Medelis Healthcare, we are committed to reliable delivery of genuine, quality-assured formulations to our distributor and stockist network across India. This Shipping Policy explains our order process, delivery timelines and related terms.",
    sections: [
      {
        heading: "1. Delivery Areas",
        body: "We currently supply to registered distributors, stockists and PCD partners across India. Orders outside India cannot be processed at this time.",
      },
      {
        heading: "2. Freight and Delivery Charges",
        body: lines(
          "Freight terms — whether borne by Medelis Healthcare or the distributor — are agreed upon in the territory or purchase agreement before an order is confirmed.",
          "Any nominal freight charges for orders below the agreed minimum order quantity will be communicated before order confirmation.",
        ),
      },
      {
        heading: "3. How to Place an Order",
        body: lines(
          "Orders are placed as follows:",
          "Submit an enquiry through this website, or contact our regional distribution desk directly, listing the molecules, ranges or SKUs required along with quantities.",
          "Our team reviews the enquiry and confirms available stock, rates and delivery timelines in writing.",
          "Once you confirm the order in writing against our quotation, it is scheduled for dispatch.",
        ),
      },
      {
        heading: "4. Delivery Timeline",
        body: lines(
          "Once an order is confirmed in writing, standard SKUs are typically dispatched within 5 to 7 working days, subject to stock availability, and you can expect delivery within 7 to 12 business days depending on your location.",
          "Newly launched formulations or large-volume orders may carry a longer dispatch window, which will be communicated at the time of order confirmation.",
        ),
      },
      {
        heading: "5. Payment Options",
        body: lines(
          "We offer the following payment methods for confirmed orders:",
          "Bank Transfer (NEFT/RTGS)",
          "Cheque or Demand Draft",
          "Credit terms, where extended, as agreed in the distributor or territory agreement",
          "This website does not process online card payments, and does not offer Cash on Delivery, as it is not a direct-to-patient retail platform.",
        ),
      },
      {
        heading: "6. Order Editing and Cancellation",
        body: lines(
          "Orders can only be edited or cancelled before dispatch.",
          "Write to us at {email} or call our distribution desk with your order reference number.",
          "Once an order has been dispatched, cancellation is no longer possible.",
        ),
      },
      {
        heading: "7. Licensing Requirements",
        body: lines(
          "All partners must hold a valid drug licence and any other documentation required under applicable pharmaceutical distribution regulations before an order can be dispatched.",
          "Orders from partners without current, verified licensing documentation will not be processed.",
        ),
      },
      {
        heading: "8. Order Processing Steps",
        body: lines(
          "An enquiry is submitted and reviewed by our distribution desk.",
          "Rates, availability and delivery timelines are confirmed in writing.",
          "The partner confirms the order against our quotation.",
          "Stock is dispatched via our logistics partners to the confirmed delivery address.",
        ),
      },
      {
        heading: "9. Stock Availability",
        body: "Stock levels are updated regularly but may vary by batch or location. If an SKU in your order is temporarily unavailable, we will notify you and offer available alternatives from the same range where possible.",
      },
      {
        heading: "10. Receiving Orders",
        body: "Please ensure an authorised representative is available to receive and verify the shipment against the invoice and packing list at the time of delivery.",
      },
      {
        heading: "11. Order Tracking",
        body: "You will receive email or phone updates from our distribution desk at key stages of your order, from confirmation through to dispatch.",
      },
      {
        heading: "12. Delays and Unfulfilled Orders",
        body: "If an order cannot be fulfilled in part or in full, we will inform you promptly and offer either a revised delivery schedule or an adjustment to the order.",
      },
      {
        heading: "13. Quality and Authenticity",
        body: lines(
          "Medelis Healthcare sources formulations from certified, regulated manufacturers.",
          "Every batch dispatched carries transparent composition labelling and remains within its stated shelf life at the time of delivery.",
        ),
      },
      {
        heading: "14. Customer Support",
        body: lines("Email: {email}", "Phone: {phone}"),
      },
    ],
  },

  {
    slug: "return-policy",
    title: "Return Policy",
    intro:
      "We do our best to ensure that every order is delivered according to your specifications. This Return Policy applies to bulk stock supplied to registered distributors, stockists and PCD partners, and does not cover retail-style consumer refunds, as this website does not sell directly to individual patients.",
    sections: [
      {
        heading: "Reporting an Issue",
        body: "If you receive an incomplete order, or damaged or incorrect product(s), please notify our distribution desk immediately, or within 10 working days of receiving the shipment, to ensure prompt resolution. Medelis Healthcare will not be able to accept liability for delivery issues reported after this window.",
      },
      {
        heading: "Eligibility for Returns",
        body: lines(
          "We accept returns for a batch if:",
          "- The item(s) received do not match your confirmed order.",
          "- The item(s) were damaged in transit or short-shipped (such deliveries should be refused at the doorstep).",
          "- The item(s) are due to expire within 3 months of delivery.",
          "If you notice a shipment is damaged at the time of delivery, please do not accept it. Please check your order carefully at the time of receipt. Replacement for a damaged item is subject to stock availability; in the absence of a replacement, a credit note will be issued.",
        ),
      },
      {
        heading: "Conditions for Returns",
        body: lines(
          "- Items being returned must be in their original manufacturer packaging, with labels and barcode intact.",
          "- Only fully unused strips, bottles or cartons can be returned.",
          "- The batch number of the returned product must match the number on the sales invoice.",
          "- The original sales invoice must accompany the return for it to be processed.",
        ),
      },
      {
        heading: "Returns We Do Not Accept",
        body: lines(
          "- Partially used strips or opened bottles/cartons.",
          "- Products requiring specific storage conditions, such as temperature-controlled or cold-chain items.",
          "- Products that have expired after delivery.",
          "- A second return request against the same batch or order.",
        ),
      },
      {
        heading: "Exceptions",
        body: "We are unable to offer replacement or credit for certain product categories where noted at the time of order confirmation. Medelis Healthcare reserves the right to decline a return for any product specifically marked as non-returnable at the time of order confirmation.",
      },
      {
        heading: "Contact",
        body: "To raise a return request, write to {email}.",
      },
    ],
  },
];
