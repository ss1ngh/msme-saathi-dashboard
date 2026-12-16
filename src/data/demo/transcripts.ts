import type { AgentModule, SourceCitation } from "@/types/common";

export type DemoOwnerContext = {
  firstName: string;
  businessName: string;
  businessType: string;
  location: string;
};

type ScenarioExchange = {
  user: string;
  assistant: string;
  sources?: SourceCitation[];
};

export type DemoScenario = {
  id: string;
  agent: AgentModule;
  title: string;
  exchanges: ScenarioExchange[];
};

const UDYAM: SourceCitation = {
  title: "Udyam Registration portal",
  publisher: "Ministry of Micro, Small and Medium Enterprises",
  url: "https://udyamregistration.gov.in/",
};

const GST: SourceCitation = {
  title: "Goods and Services Tax portal",
  publisher: "GST Council / Government of India",
  url: "https://www.gst.gov.in/",
};

const MSME_CHAMPIONS: SourceCitation = {
  title: "MSME Champions portal",
  publisher: "Ministry of Micro, Small and Medium Enterprises",
  url: "https://champions.gov.in/",
};

const SIDBI: SourceCitation = {
  title: "Small Industries Development Bank of India",
  publisher: "SIDBI",
  url: "https://www.sidbi.in/",
};

const CGTMSE: SourceCitation = {
  title: "Credit Guarantee Fund Trust for Micro and Small Enterprises",
  publisher: "CGTMSE",
  url: "https://www.cgtmse.in/",
};

const GEM: SourceCitation = {
  title: "Government e-Marketplace",
  publisher: "Government of India",
  url: "https://gem.gov.in/",
};

const NSIC: SourceCitation = {
  title: "National Small Industries Corporation",
  publisher: "NSIC",
  url: "https://www.nsic.co.in/",
};

const MCA: SourceCitation = {
  title: "Ministry of Corporate Affairs — registration and compliance",
  publisher: "Ministry of Corporate Affairs",
  url: "https://www.mca.gov.in/",
};

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "compliance-1",
    agent: "Compliance Navigator",
    title: "GST registration requirements",
    exchanges: [
      {
        user: "I run {businessName} in {location}. A buyer has asked for a GST invoice. Do I need to register for GST?",
        assistant:
          "Hi {firstName}, GST registration generally depends on your turnover and the type of supplies you make. For many service providers the threshold is ₹20 lakh a year, and for many goods suppliers it is ₹40 lakh, though special-category states and some goods have lower limits. Inter-state taxable supplies usually require registration regardless of turnover.\n\nSince you are in {location}, I can help you check which threshold applies to your business type. This is general information, not a legal determination.",
        sources: [GST],
      },
      {
        user: "Most of my sales are within my state, but I have one order from another state. What documents should I keep ready?",
        assistant:
          "For a regular GST registration application, keep these handy:\n\n- PAN of the business or proprietor\n- Aadhaar of the authorised signatory\n- Proof of business place, such as a rent agreement with a utility bill or ownership papers\n- Bank account details and a cancelled cheque or statement\n- Photograph of the authorised signatory\n- Details of the inter-state order or invoice\n\nThe application is filed on the GST portal. I cannot file it for you, but I can help you prepare a document checklist and note the questions to ask a tax professional.",
        sources: [GST],
      },
      {
        user: "What happens after I submit the application?",
        assistant:
          "After submission you receive an application reference number (ARN). Officers may ask for clarification or additional documents within the timeline shown on the portal, so keep an eye on the registered email and SMS. Once approved, your GSTIN appears on the portal.\n\nNext advised step: keep the ARN, acknowledgment and any clarification replies together. If you would like a tax practitioner to review the application before filing, I can raise a request for a counsellor to connect you.",
        sources: [GST],
      },
    ],
  },
  {
    id: "compliance-2",
    agent: "Compliance Navigator",
    title: "Understanding annual compliance requirements",
    exchanges: [
      {
        user: "I registered {businessName} last year and I am not sure which annual filings apply to me.",
        assistant:
          "Happy to help you build a checklist, {firstName}. For a proprietorship registered on Udyam, annual compliance is usually light: Udyam details are updated when they change, and the enterprise may need to furnish information for the MSME annual survey. If you are also registered for GST, separate GST returns apply. If the business is a company or LLP, filings under the Companies Act or LLP Act would apply instead.\n\nWhich registrations does {businessName} currently hold?",
        sources: [UDYAM, GST],
      },
      {
        user: "Only Udyam registration. No GST yet, and it is a sole proprietorship.",
        assistant:
          "Thank you. Based on what you have shared, your compliance calendar is likely to include:\n\n1. Keep Udyam details current — update turnover, investment and bank details when they change.\n2. Watch for the annual MSME survey notification and submit the requested information.\n3. Review whether GST registration becomes necessary as turnover grows or if you start inter-state supplies.\n4. Keep income-tax records as required for a proprietorship.\n\nI have generated a draft checklist in the Compliance Navigator. It is general guidance and does not replace advice from a chartered accountant.",
        sources: [UDYAM],
      },
      {
        user: "Can you file the annual survey for me when it opens?",
        assistant:
          "No — MSME Saathi does not file statutory returns or submissions. You or your authorised representative need to file on the official portal. I can remind you what information to gather, and the checklist can be shared with your accountant.\n\nYour advised step for this month: confirm your Udyam details are accurate and note the survey window when it is announced.",
        sources: [UDYAM],
      },
    ],
  },
  {
    id: "credit-1",
    agent: "Credit Readiness",
    title: "Documents required for working capital",
    exchanges: [
      {
        user: "My buyers pay late and I need working capital for {businessName}. What documents will a lender typically ask for?",
        assistant:
          "Hi {firstName}. Most lenders assess working capital requests using a common set of documents:\n\n- Last 2–3 years of financial statements and income-tax returns\n- GST returns and sales invoices for the last 12 months\n- Bank statements for the last 6–12 months\n- KYC of the proprietor and business\n- Details of existing loans and repayment track\n- A short note on the purpose and expected repayment source\n\nI can help you organise this into a credit-readiness pack. Lenders make their own credit decisions, and I cannot predict approval or generate a credit score.",
        sources: [SIDBI],
      },
      {
        user: "My GST returns are regular but my bank statements show seasonal dips. Is that a problem?",
        assistant:
          "Seasonal variation is common for businesses like {businessType}. Lenders look at the pattern rather than a single month, so it helps to explain the cycle briefly: peak months, lean months and how you cover fixed costs.\n\nIn your credit-readiness pack, add a one-page note covering:\n- Why sales dip in certain months\n- Your order pipeline for the next quarter\n- How much working capital gap you are asking to cover\n\nThat context helps a credit officer read the statements correctly.",
        sources: [CGTMSE, SIDBI],
      },
      {
        user: "Is my business eligible for a collateral-free loan?",
        assistant:
          "Several schemes, including the CGTMSE credit guarantee route, may allow member lending institutions to offer collateral-free credit to eligible micro and small enterprises. Eligibility depends on the lender and the scheme conditions, so I cannot confirm it for {businessName}.\n\nThe useful next step is to complete the document checklist and share it with a bank or an SIDBI-referred institution. If you would like, I can request a counsellor to help you review the pack before you approach lenders.",
        sources: [CGTMSE],
      },
    ],
  },
  {
    id: "credit-2",
    agent: "Credit Readiness",
    title: "Preparing a credit-readiness pack",
    exchanges: [
      {
        user: "I want to apply for a term loan to buy a machine for {businessName}. Where should I start?",
        assistant:
          "Hi {firstName}. Start with a credit-readiness pack that tells a clear story: what the machine will do, how much it costs, and how the additional capacity will be repaid.\n\nA typical pack includes your business profile, last 2–3 years of financials, bank statements, GST returns, loan obligations, the supplier quotation and a simple projection for the new machine. I cannot approve or reject a loan, but I can help you assemble the pack.",
        sources: [SIDBI],
      },
      {
        user: "What should the projection include? I have never made one.",
        assistant:
          "Keep it simple and honest. A one-page projection with monthly figures for 12–18 months is usually enough at this stage:\n\n- Expected additional units sold or jobs completed\n- Price per unit and expected realisation\n- Direct costs such as raw material, power and labour\n- The proposed EMI\n- Net cash left after the EMI\n\nUse conservative volumes for {businessType} and note the assumptions. Your accountant should review the final numbers before submission.",
        sources: [SIDBI],
      },
      {
        user: "I have the quotation and last year's returns. What is missing?",
        assistant:
          "You already have two key inputs. From the checklist, the likely gaps are 6–12 months of bank statements, the latest GST returns, a loan obligations summary and the one-page projection.\n\nI have marked those as open items in your Credit Readiness pack. Once they are uploaded in your account, a counsellor can help review completeness before you share the pack with a lender.",
        sources: [CGTMSE, MSME_CHAMPIONS],
      },
    ],
  },
  {
    id: "market-1",
    agent: "Market Access Navigator",
    title: "Government tender opportunities",
    exchanges: [
      {
        user: "Can {businessName} sell to government departments? I keep hearing about GeM.",
        assistant:
          "Yes — Government e-Marketplace (GeM) is the main portal where central ministries and many state departments buy goods and services. {businessName} can explore registering as a seller if your products fit a listed category.\n\nRegistration is free and done on the GeM portal. You will need PAN, GST details where applicable, bank details and product information. I can guide you through the seller journey, but I cannot create listings or bid on your behalf.",
        sources: [GEM],
      },
      {
        user: "What do I need before I register as a seller?",
        assistant:
          "For a proprietorship or small firm, keep these ready:\n\n- PAN and Aadhaar of the authorised person\n- GSTIN, if you are registered\n- Bank account and cancelled cheque\n- Udyam registration details, if available\n- Product catalogue with specifications, HSN codes and photographs\n- Details of any past government orders, if applicable\n\nAlso compare your prices with similar listings so your catalogue is competitive.",
        sources: [GEM, UDYAM],
      },
      {
        user: "Where else can I look for buyers beyond GeM?",
        assistant:
          "Two useful routes are:\n\n1. NSIC's buyer-seller meets and tender mart, which connect MSEs with institutional buyers.\n2. District Industries Centre and MSME Di offices in {location}, which share local vendor development programmes.\n\nYour advised step: shortlist two tenders or buyer meets that match your capacity in the next 30 days. I can add them to your Market Access worksheet.",
        sources: [NSIC, MSME_CHAMPIONS],
      },
    ],
  },
  {
    id: "market-2",
    agent: "Market Access Navigator",
    title: "Finding buyers outside the home state",
    exchanges: [
      {
        user: "Most of my customers are in {location}. I want to find buyers in other cities for {businessName}'s products.",
        assistant:
          "Let's map a practical route, {firstName}. For a business like {businessName}, the usual first step is to identify which buyer segment values your product most — wholesalers, large retailers, OEMs or institutional buyers.\n\nFrom there we can look at trade fairs, NSIC programmes, industry association directories and e-marketplaces. I can help you build a target list and outreach note; I cannot negotiate or book orders for you.",
        sources: [NSIC],
      },
      {
        user: "What should I send to a prospective distributor?",
        assistant:
          "A short buyer profile works better than a long brochure:\n\n- What you make, monthly capacity and lead time\n- Quality checks or certifications you hold\n- Your best-selling specifications and pack sizes\n- Price band and minimum order quantity\n- Two or three references or sample terms\n\nKeep it to one or two pages and mention that you are Udyam-registered if you are. Avoid claiming approvals you do not have.",
        sources: [UDYAM],
      },
      {
        user: "Can you contact distributors on my behalf?",
        assistant:
          "No — MSME Saathi does not offer live brokerage or auto-booking. Outreach stays in your hands or with a counsellor you approve. What I can do is prepare the buyer profile and a tracker so every conversation is followed up.\n\nNext advised step: pick five target buyers this week and send the profile to the first two.",
        sources: [NSIC],
      },
    ],
  },
  {
    id: "setup-1",
    agent: "Business Setup",
    title: "Business registration guidance",
    exchanges: [
      {
        user: "I am starting {businessName} as a small proprietorship in {location}. Which registrations should I do first?",
        assistant:
          "Congratulations on starting out, {firstName}. For most small proprietorships, the practical sequence is:\n\n1. Udyam registration for MSME recognition — it is free and online.\n2. GST registration if your turnover crosses the threshold or you make inter-state taxable supplies.\n3. Shops and Establishment registration where your state requires it.\n4. Current account in the business name, with PAN and Udyam details.\n\nA proprietorship is not separately incorporated, so MCA incorporation does not apply unless you choose a company, LLP or OPC.",
        sources: [UDYAM, MCA],
      },
      {
        user: "What do I need for Udyam registration?",
        assistant:
          "You need your Aadhaar and PAN, the business name, address and bank details, and information on investment in plant and machinery and annual turnover. The portal fetches some details automatically based on your PAN and GSTIN.\n\nUse the official portal directly — there is no fee for Udyam registration. After submitting, keep the Udyam Registration Number and certificate safely.",
        sources: [UDYAM],
      },
      {
        user: "Should I register as a company instead?",
        assistant:
          "That depends on your plans for investment, partners and risk. A proprietorship is simpler and cheaper to run; a private limited company adds compliance but can make it easier to bring in equity investors. LLP sits between the two.\n\nI can share a comparison sheet, but the choice is yours. If you want to talk it through with a professional, I can request a counsellor call.",
        sources: [MCA],
      },
    ],
  },
  {
    id: "setup-2",
    agent: "Business Setup",
    title: "Opening a current account and getting Udyam-ready",
    exchanges: [
      {
        user: "My Udyam certificate is ready for {businessName}. I now want to open a current account.",
        assistant:
          "Good progress, {firstName}. Banks usually ask for:\n\n- Udyam certificate and PAN\n- Aadhaar and a recent photograph of the proprietor\n- Proof of business address, such as a rent agreement and utility bill\n- Two recent passport-size photographs, if requested\n- KYC for any signatory\n\nRequirements vary slightly by bank, so confirm the list with your branch before visiting.",
        sources: [UDYAM],
      },
      {
        user: "I work from home. Is a separate address proof needed?",
        assistant:
          "Many banks accept a self-declaration for a home-based business along with a utility bill and the Udyam certificate showing the same address. Some may ask for an additional document. Ask the branch to confirm in writing so you do not make multiple trips.\n\nKeep the Udyam address and the bank records consistent. If your address changes later, update Udyam as well.",
        sources: [UDYAM],
      },
      {
        user: "Once the account is open, what should I track from day one?",
        assistant:
          "Start with three simple habits:\n\n- Keep business receipts and payments in the current account only\n- Raise a numbered invoice for every sale\n- Set aside a monthly folder for bank statements, GST records and purchase bills\n\nThis makes future credit-readiness work much easier. I have added these to your Business Setup pack.",
        sources: [MSME_CHAMPIONS],
      },
    ],
  },
  {
    id: "referral-1",
    agent: "Institutional Referral",
    title: "Finding institutional support",
    exchanges: [
      {
        user: "I need help beyond information — {businessName} is facing a working capital crunch and I do not know which institution to approach.",
        assistant:
          "Thank you for explaining, {firstName}. I can help you find a suitable institutional route, but any referral is created only after a counsellor reviews your case and you approve sharing your details.\n\nIn the meantime, can you tell me whether you already have a bank relationship, any existing credit facility, and whether your GST and bank records are up to date?",
      },
      {
        user: "I have a savings account with a bank but no business loan. GST is regular for the last two years.",
        assistant:
          "That gives us a starting point. Possible routes include your existing bank's MSME desk, the SIDBI-supported credit facilitation network, and the MSME Champions portal for grievance or facilitation support. Which route fits best depends on your loan requirement and documents.\n\nI have noted your case summary for a counsellor. They will contact you before sharing anything with an institution.",
        sources: [SIDBI, MSME_CHAMPIONS],
      },
      {
        user: "Please go ahead and refer me to SIDBI directly.",
        assistant:
          "I am not able to make an automatic referral. Your case is now marked for counsellor review, and you will be asked to confirm the institutions and information you are comfortable sharing.\n\nOnce approved, the referral is created and its status will be visible to you and the programme team. Until then, a counsellor can help you prepare the documents most lenders ask for.",
        sources: [SIDBI],
      },
    ],
  },
  {
    id: "referral-2",
    agent: "Institutional Referral",
    title: "Seeking help with a delayed payment from a buyer",
    exchanges: [
      {
        user: "A large buyer has not paid {businessName} for three months. Is there an official route to escalate this?",
        assistant:
          "Delayed payments from buyers can create serious cash-flow stress. India has a statutory framework for delayed payments to micro and small enterprises, and the MSME Champions portal offers a facilitation route for certain grievances.\n\nI can help you organise the facts — invoice dates, amounts, buyer details and follow-up records — before you decide on a route. This is general information, not legal advice.",
        sources: [MSME_CHAMPIONS],
      },
      {
        user: "I have the invoices and email reminders. What details should I put together?",
        assistant:
          "Prepare a one-page summary with:\n\n- Your Udyam number and business details\n- Buyer name and invoice numbers\n- Invoice dates, due dates and amounts outstanding\n- Evidence of delivery or acceptance\n- A timeline of reminders and replies\n\nKeep original documents safe. A counsellor can help you understand the options, and you may also consult a legal or accounting professional for advice specific to your case.",
        sources: [MSME_CHAMPIONS],
      },
      {
        user: "Can MSME Saathi file the complaint for me?",
        assistant:
          "No. MSME Saathi does not file complaints or provide binding legal advice. You or your authorised representative would file on the relevant official portal.\n\nWith your approval, I can ask a counsellor to review your summary and suggest the next practical step. Your case is now queued for that review.",
        sources: [MSME_CHAMPIONS],
      },
    ],
  },
];

export const SCENARIO_BY_ID = Object.fromEntries(
  DEMO_SCENARIOS.map((scenario) => [scenario.id, scenario]),
) as Record<string, DemoScenario>;
