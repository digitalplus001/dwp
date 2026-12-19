// DWP Private Client service catalog.
// Prices, packages and public copy live here; the public pages and the API
// both read from this single source.

const PRIVATE_CLIENT_DISCLOSURE =
  "DWP is not a law firm and does not provide legal or tax advice. LLC formation, trust drafting and estate planning are coordinated with qualified independent legal counsel licensed in the applicable jurisdiction. Asset protection structures do not guarantee protection against all claims, creditors or losses. Crypto tax reports depend on the completeness of the records you supply; review any report with a qualified tax professional before you file.";

const SERVICES = [
  {
    key: "llc",
    name: "LLC & Entity Formation",
    shortName: "LLC Formation",
    icon: "bi-buildings",
    eyebrow: "Private Client · Entity",
    tagline: "Form a Wyoming LLC built for digital asset investors",
    summary:
      "A done-for-you formation service built for crypto. Crypto-specific operating agreement, EIN, registered agent and digital asset succession clauses included.",
    priceNote: "$1,500 one-time + $100/month",
    timeline: "Wyoming standard processing: 3 to 7 business days",
    pageCta: "Form Your Wyoming LLC",
    highlights: [
      { icon: "bi-key", title: "Wallet control and key custody", body: "Who holds keys. Who can authorize transactions. What happens to access when a manager changes." },
      { icon: "bi-shield-check", title: "Multi-signature governance", body: "Signing requirements, quorum rules and emergency authority for multi-sig wallets." },
      { icon: "bi-graph-up-arrow", title: "Staking and validator activity", body: "Treatment of yield-bearing positions, reward attribution and validator selection authority." },
      { icon: "bi-diagram-3", title: "Fork and airdrop handling", body: "How new assets created by forks and airdrops belong to the entity." },
      { icon: "bi-safe", title: "Incapacitation and succession", body: "Successor manager authority, including access protocols for private keys." },
      { icon: "bi-arrow-left-right", title: "Member transfer restrictions", body: "Permitted transferees, valuation method and consent rules that work with estate planning." }
    ],
    includes: [
      "Wyoming LLC formation and state filings",
      "Crypto-specific operating agreement (with independent counsel)",
      "EIN filing with the IRS",
      "Registered agent service for the first year",
      "Digital asset succession clauses in the operating agreement",
      "Annual renewal coordination and ongoing administrative support",
      "Email support from the DWP client team during formation"
    ],
    steps: [
      { title: "Create your order", body: "Pick the Wyoming Digital Asset LLC package and tell us about your entity." },
      { title: "Pay with crypto", body: "Use the crypto wallet details shown on your order, then upload your transaction hash or screenshot." },
      { title: "We verify and begin", body: "Our team confirms the payment and opens your formation file. Single-member LLCs only." },
      { title: "Sign and finish", body: "Review your details, sign your W-9 and operating agreement, and record your capital contribution." }
    ],
    faqs: [
      { q: "Do I need to live in Wyoming?", a: "No. Wyoming LLCs can be formed by residents of any state and by non-U.S. residents. Wyoming requires a registered agent and registered office in the state; both are included." },
      { q: "Why Wyoming?", a: "Wyoming was the first U.S. state to pass comprehensive digital asset legislation. Member names are not required in public filings, and Wyo. Stat. § 17-29-503 addresses creditor remedies with a charging order." },
      { q: "Can the LLC be owned by a trust?", a: "Yes. Many clients pair the LLC with a revocable living trust. The trust owns the membership interest through an Assignment of Interest." },
      { q: "What happens after I pay?", a: "Once our team confirms your payment, we open your formation file and guide you through business details, document signing and filing." }
    ],
    packages: [
      {
        key: "wyoming-digital-llc",
        name: "Wyoming Digital Asset LLC",
        amount: 1500,
        priceLabel: "$1,500",
        billing: "one-time + $100/month",
        note: "Includes Wyoming filing fee, EIN filing and first year of registered agent service. The $100/month plan covers registered agent, annual renewal coordination and administrative support.",
        features: ["Wyoming SOS filing", "Crypto-specific operating agreement", "EIN filing", "Registered agent", "Succession clauses"],
        featured: true
      }
    ]
  },
  {
    key: "living-trust",
    name: "Revocable Living Trust",
    shortName: "Living Trust",
    icon: "bi-bank",
    eyebrow: "Private Client · Trust",
    tagline: "The legal container your crypto needs after you are gone",
    summary:
      "Self-directed revocable living trust packages paired with your Wyoming Digital Asset LLC. Keep digital assets out of probate and off the public record.",
    priceNote: "Self-directed packages from $1,000",
    timeline: "U.S. residents only · No estate attorney included",
    pageCta: "View the Packages",
    highlights: [
      { icon: "bi-unlock", title: "You stay in control", body: "While you are alive you serve as trustee and beneficiary. Buy, sell and manage holdings as you do today." },
      { icon: "bi-person-check", title: "Successor trustee takes over", body: "If you die or become incapacitated, the successor you named follows your written instructions." },
      { icon: "bi-eye-slash", title: "Avoids probate", body: "Assets titled to the trust generally pass without probate and stay off the public court record." },
      { icon: "bi-pencil", title: "Revocable at any time", body: "Change beneficiaries, trustees or instructions whenever you want." }
    ],
    includes: [
      "Structural trust template prepared by an independent attorney",
      "Digital asset provisions for wallets, keys and exchange accounts",
      "Beneficiary and successor trustee designations",
      "Coordination with your Wyoming Digital Asset LLC",
      "Assignment of LLC interest (in the Bridge and Bundle packages)",
      "Step-by-step setup guide you complete yourself"
    ],
    steps: [
      { title: "Choose your package", body: "Formation only, assignment only, or both together in the Legacy Bundle." },
      { title: "Pay with crypto", body: "Use the crypto wallet details shown on your order, then upload your transaction hash or screenshot." },
      { title: "Receive your documents", body: "After our team confirms payment, your template and setup instructions are prepared for you." },
      { title: "Fund the trust", body: "Move your LLC interest into the trust with the Assignment of Interest, then retitle accounts." }
    ],
    faqs: [
      { q: "Do these packages include an attorney?", a: "No. These packages are self-directed. DWP provides structural templates prepared by an independent attorney and coordinates the pairing with your Wyoming Digital Asset LLC. You complete the trust setup yourself." },
      { q: "Which package is right for me?", a: "If you only need the trust, choose Formation. If you already have an LLC and a trust but never assigned the LLC interest, choose the Assignment Bridge. If you need both, choose the Legacy Bundle." },
      { q: "Does a revocable trust protect against creditors?", a: "No. A revocable living trust does not protect assets from creditors or lawsuits and does not change income tax treatment. For creditor protection, see the Wyoming Asset Protection Trust." },
      { q: "Who can buy a trust package?", a: "Trust services are available to U.S. residents only." }
    ],
    packages: [
      {
        key: "digital-asset-living-trust",
        name: "Digital Asset Living Trust Formation",
        amount: 1000,
        priceLabel: "$1,000",
        billing: "one-time",
        note: "You already have a Wyoming Digital Asset LLC and need the trust set up around it. No estate attorney included.",
        features: ["Attorney-prepared trust template", "Digital asset provisions", "Beneficiary designations"],
        featured: false
      },
      {
        key: "living-trust-assignment-bridge",
        name: "Living Trust Assignment Bridge",
        amount: 1000,
        priceLabel: "$1,000",
        billing: "one-time",
        note: "You have both an LLC and a living trust, but the assignment of LLC interest into the trust was never properly executed.",
        features: ["Assignment of LLC interest", "Trust funding instructions", "Records updated"],
        featured: false
      },
      {
        key: "living-trust-legacy-bundle",
        name: "Living Trust Legacy Bundle",
        amount: 1000,
        priceLabel: "$1,000",
        billing: "one-time",
        note: "The living trust and the Assignment of Interest in one engagement. A commonly chosen starting point for new clients.",
        features: ["Everything in Formation", "Everything in Assignment Bridge", "Coordinated single engagement"],
        featured: true
      }
    ]
  },
  {
    key: "wapt",
    name: "Wyoming Asset Protection Trust",
    shortName: "Asset Protection Trust",
    icon: "bi-shield-lock",
    eyebrow: "Private Client · Estate",
    tagline: "When a basic living trust is no longer the right tool",
    summary:
      "Attorney-drafted estate plans for complex estates, plus a Wyoming Asset Protection Trust option for clients who need creditor protection.",
    priceNote: "Attorney-drafted plans from $2,895 to $11,995",
    timeline: "Typically 30 to 45 days once decisions are made",
    pageCta: "Start Your Estate Plan",
    highlights: [
      { icon: "bi-people", title: "Revocable Living Trust", body: "Drafted for your home state's requirements, with a pour-over will, powers of attorney and health care directive." },
      { icon: "bi-lock", title: "Wyoming Asset Protection Trust (DAPT)", body: "Built for creditor protection under Wyoming law, subject to the seasoning period and claims that exist at funding." },
      { icon: "bi-pie-chart", title: "IDGT option for larger estates", body: "Designed to move future appreciation outside your taxable estate. Results depend on your facts and current tax law." },
      { icon: "bi-hourglass-split", title: "A trusted timeline", body: "About 30 days for a revocable plan and 30 to 45 days for a DAPT once decisions are made." }
    ],
    includes: [
      "Revocable Living Trust drafted by the partner law firm",
      "Pour-over will, powers of attorney and health care directive",
      "Wyoming choice of law option and dynasty trust clause (Legacy plan)",
      "Wyoming Asset Protection Trust with a Wyoming-based trustee",
      "Defined roles: trustee, distribution advisor, investment advisor and optional trust protector",
      "Attorney review of your existing documents and asset locations"
    ],
    steps: [
      { title: "Choose your starting point", body: "Pay the $2,895 deposit for an attorney-drafted plan, or the $2,895 deposit toward the $11,995 Wyoming Asset Protection Trust." },
      { title: "We confirm your payment", body: "Our team verifies your deposit, then introduces you to the partner attorney." },
      { title: "Attorney review", body: "A partner attorney reviews your assets, goals and family situation, and recommends the right plan." },
      { title: "Drafting and signing", body: "The attorney drafts your documents against an agreed design. Any balance is reviewed with you before you move forward." }
    ],
    faqs: [
      { q: "How much does an estate plan cost?", a: "Every plan starts with a $2,895 deposit applied in full toward your plan. Estate plans range from $2,895 to $5,995, depending on the plan your attorney recommends. The Wyoming Asset Protection Trust is $11,995. Your attorney reviews any additional balance with you before you move forward." },
      { q: "What is the difference between the Revocable Living Trust and the Wyoming Asset Protection Trust?", a: "A revocable trust keeps assets out of probate but does not protect them from creditors while you are alive. The Wyoming Asset Protection Trust is designed to protect the assets themselves from future creditor claims under Wyoming law." },
      { q: "What is a seasoning period?", a: "Protection applies only after a seasoning period. Wyoming has no single period; it varies by claim type and whether a creditor had notice of the transfer. Claims that exist when you fund the trust can still reach the assets." },
      { q: "Is a payment plan available?", a: "Yes, a payment plan is available for the Wyoming Asset Protection Trust. Talk to our team when you place your order." }
    ],
    packages: [
      {
        key: "revocable-living-trust",
        name: "Attorney-Drafted Revocable Living Trust",
        amount: 2895,
        priceLabel: "$2,895 deposit",
        billing: "deposit · plans $2,895–$5,995",
        note: "Your $2,895 deposit is applied in full toward your plan. Your attorney reviews any additional balance with you before you move forward.",
        features: ["Signature, Premier or Legacy plan", "Pour-over will", "Powers of attorney", "Health care directive"],
        featured: false
      },
      {
        key: "irrevocable-trust-full",
        name: "Wyoming Asset Protection Trust (DAPT)",
        amount: 2895,
        priceLabel: "$2,895 deposit",
        billing: "deposit toward $11,995",
        note: "Total price is $11,995. Payment plan available. Your deposit is applied in full toward the trust.",
        features: ["Creditor / lawsuit protection", "Wyoming-based trustee", "Trust protector option", "IDGT option for larger estates"],
        featured: true
      }
    ]
  },
  {
    key: "crypto-tax",
    name: "Crypto Tax Support",
    shortName: "Crypto Tax",
    icon: "bi-receipt-cutoff",
    eyebrow: "Private Client · Tax",
    tagline: "Crypto tax records and reports, without the guesswork",
    summary:
      "Cost basis across wallets and exchanges, Form 1099-DA matching, Form 8949 and a TurboTax export. Start with the member plan, add a history rebuild or a CPA introduction when you need more.",
    priceNote: "Member plan $349/year · other paths quoted",
    timeline: "Reports for every tax year back to 2013",
    pageCta: "Start Your Tax Plan",
    highlights: [
      { icon: "bi-wallet2", title: "All your records in one place", body: "Exchanges, hardware wallets and on-chain activity, including DeFi, staking and airdrops." },
      { icon: "bi-file-earmark-check", title: "Reports your accountant can use", body: "Form 8949, capital gains, an audit report and a free accountant login." },
      { icon: "bi-clock-history", title: "Past years too", body: "Reports for every tax year back to 2013 if you are behind." },
      { icon: "bi-person-badge", title: "Help when you need it", body: "Member pricing on history rebuilds and introductions to independent crypto CPAs." }
    ],
    includes: [
      "Crypto tax software at member pricing: $349 a year (public price $499)",
      "Up to 100,000 transactions per year",
      "Read-only connections to exchanges and wallets",
      "Form 1099-DA matching, Form 8949 and TurboTax export",
      "Free accountant login and a free screening call",
      "Reports for every tax year back to 2013"
    ],
    steps: [
      { title: "Place your order", body: "Choose the member plan. For a history rebuild or CPA introduction, place an order and our team will follow up with a quote." },
      { title: "Pay with crypto", body: "Use the crypto wallet details shown on your order, then upload your transaction hash or screenshot." },
      { title: "Get set up", body: "Once payment is confirmed, we send you the member plan instructions and a screening call link." },
      { title: "Connect and report", body: "Connect your accounts with read-only access, check the gaps, and hand your accountant a finished report." }
    ],
    faqs: [
      { q: "Do you file my tax return?", a: "No. The software keeps your records in order and produces your reports. You, your accountant or TurboTax file the return. DWP does not prepare or sign returns." },
      { q: "Can DWP see my tax data?", a: "No. Your tax data stays with the software provider. Connections use read-only access and cannot move funds." },
      { q: "I have never sold. Do I still need this?", a: "Yes, your records still matter. Exchanges close and logins get lost. Keeping accurate records now helps you later." },
      { q: "My crypto is in an LLC or trust. Does it cover that?", a: "A single-member LLC with a U.S. owner (unless taxed as a corporation) or a revocable living trust is reported on your personal return. Multi-member LLCs and non-grantor trusts file their own return and usually need a specialist CPA." }
    ],
    packages: [
      {
        key: "tax-member-plan",
        name: "Crypto Tax Software — Member Plan",
        amount: 349,
        priceLabel: "$349/year",
        billing: "yearly · renews at $349",
        note: "Software access for up to 100,000 transactions, reports back to 2013 and a free accountant login.",
        features: ["3,500+ exchanges, wallets and chains", "Form 8949 + TurboTax export", "Audit report", "Free screening call"],
        featured: true
      },
      {
        key: "tax-history-rebuild",
        name: "History Rebuild",
        amount: 0,
        priceLabel: "Quoted",
        billing: "quoted before work starts",
        note: "Specialists rebuild years of missing or messy records. Quoted before any work starts. Place an order and our team will contact you.",
        features: ["Done-for-you reconciliation", "Member pricing", "Quoted first"],
        featured: false
      },
      {
        key: "tax-cpa-intro",
        name: "Crypto CPA Introduction",
        amount: 0,
        priceLabel: "Paid to CPA",
        billing: "independent CPA",
        note: "An introduction to an independent crypto CPA for multi-member LLCs, trusts, large sales or retirement accounts. You pay the CPA directly.",
        features: ["Vetted independent CPA", "Screening call first", "You pay the CPA directly"],
        featured: false
      }
    ]
  }
];

function findService(serviceKey) {
  return SERVICES.find((s) => s.key === serviceKey) || null;
}

function findPackage(serviceKey, packageKey) {
  const service = findService(serviceKey);
  if (!service) return null;
  return service.packages.find((p) => p.key === packageKey) || null;
}

function publicCatalog() {
  return SERVICES.map((s) => ({ ...s, packages: s.packages.map((p) => ({ ...p })) }));
}

module.exports = { SERVICES, findService, findPackage, publicCatalog, PRIVATE_CLIENT_DISCLOSURE };
