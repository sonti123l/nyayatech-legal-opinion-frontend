// Static placeholder data used in place of the removed backend APIs.
// Edit this file to change what the Drafts page shows.

export type DraftField = {
  field_key: string;
  field_type: string;
  is_required: boolean;
  filled_by: string | null;
  value: string;
};

export const STATIC_FIELDS: DraftField[] = [
  { field_key: "client_name", field_type: "text", is_required: true, filled_by: "ai", value: "Ramesh Kumar" },
  { field_key: "client_address", field_type: "text", is_required: true, filled_by: "ai", value: "12, MG Road, Bengaluru 560001" },
  { field_key: "opposite_party_name", field_type: "text", is_required: true, filled_by: null, value: "Sunrise Builders Pvt. Ltd." },
  { field_key: "agreement_date", field_type: "text", is_required: true, filled_by: "ai", value: "15 March 2024" },
  { field_key: "amount_due", field_type: "text", is_required: true, filled_by: null, value: "" },
  { field_key: "notice_period_days", field_type: "text", is_required: true, filled_by: null, value: "" },
  { field_key: "advocate_name", field_type: "text", is_required: true, filled_by: null, value: "" },
];

const filledCount = STATIC_FIELDS.filter((f) => f.value.trim()).length;

export const STATIC_DRAFT_META = {
  title: "Legal Notice for Recovery of Dues",
  temp_id: "CASE-2024-0142",
  filled_percentage: Math.round((filledCount / STATIC_FIELDS.length) * 100),
  created_at: "2026-11-18T10:30:00Z",
};

const field = (key: string) => {
  const f = STATIC_FIELDS.find((x) => x.field_key === key);
  const text = f?.value?.trim() || `[${key}]`;
  return `<span data-field="${key}" class="${f?.value ? "field-type" : "missing-field"}">${text}</span>`;
};

export const STATIC_EDITOR_DATA = {
  time: Date.now(),
  version: "2.30.8",
  blocks: [
    {
      id: "b1",
      type: "header",
      data: { text: "LEGAL NOTICE", level: 1 },
      tunes: { customAlignmentTune: { alignment: "center" } },
    },
    {
      id: "b1a",
      type: "paragraph",
      data: { text: "<i>Under Section 80 of the Code of Civil Procedure, 1908</i>" },
      tunes: { customAlignmentTune: { alignment: "center" } },
    },
    { id: "b1b", type: "delimiter", data: {} },
    {
      id: "b2",
      type: "paragraph",
      data: { text: `To,<br>${field("opposite_party_name")}` },
    },
    {
      id: "b3",
      type: "paragraph",
      data: {
        text: `Under instructions from and on behalf of my client, ${field("client_name")}, residing at ${field("client_address")}, I hereby serve upon you the following notice:`,
      },
    },
    {
      id: "b4",
      type: "paragraph",
      data: {
        text: `1. That my client entered into an agreement with you on ${field("agreement_date")}, under which you undertook to complete the obligations set out therein.`,
      },
    },
    {
      id: "b5",
      type: "paragraph",
      data: {
        text: `2. That despite repeated reminders, a sum of ₹${field("amount_due")} remains outstanding and payable by you to my client.`,
      },
    },
    {
      id: "b6",
      type: "paragraph",
      data: {
        text: `3. You are hereby called upon to pay the said amount within ${field("notice_period_days")} days of receipt of this notice, failing which my client shall be constrained to initiate appropriate legal proceedings against you at your risk as to costs and consequences.`,
      },
    },
    {
      id: "c1",
      type: "header",
      data: { text: "Terms and Conditions of Settlement", level: 2 },
    },
    {
      id: "c2",
      type: "paragraph",
      data: {
        text: "4. That the said agreement expressly provides that all payments shall be made within thirty days of the raising of an invoice, and that any delay beyond the said period shall attract interest at the rate of eighteen per cent per annum, compounded quarterly, until the date of actual realisation.",
      },
    },
    {
      id: "c3",
      type: "paragraph",
      data: {
        text: "5. That my client has duly performed every obligation cast upon it under the agreement, has supplied the goods and services in accordance with the agreed specifications, and has at no point received any complaint regarding the quality, quantity or timeliness of performance.",
      },
    },
    {
      id: "c4",
      type: "paragraph",
      data: {
        text: "6. That your failure to pay the admitted dues constitutes a clear breach of the terms of the agreement and has caused my client substantial financial loss, including loss of business opportunity, interest on working capital and administrative costs incurred in pursuing the recovery of the said amount.",
      },
    },
    {
      id: "c5",
      type: "list",
      data: {
        style: "ordered",
        meta: {},
        items: [
          { content: "Pay the principal amount stated above together with contractual interest;", meta: {}, items: [] },
          { content: "Pay a sum of ₹25,000 towards the cost of this notice;", meta: {}, items: [] },
          { content: "Confirm in writing, within seven days, the mode and date of payment;", meta: {}, items: [] },
          { content: "Refrain from any act that may prejudice the rights of my client in the interim.", meta: {}, items: [] },
        ],
      },
    },
    {
      id: "c6",
      type: "paragraph",
      data: {
        text: "7. Please note that this notice is issued without prejudice to any other right or remedy available to my client under law, including but not limited to the initiation of proceedings under the Insolvency and Bankruptcy Code, 2016, and the filing of a civil suit for recovery along with damages and costs.",
      },
    },
    {
      id: "c7",
      type: "paragraph",
      data: {
        text: "8. A copy of this notice has been retained in my office for record and further necessary action. You are advised to treat this matter with the utmost urgency in order to avoid unnecessary litigation and the attendant expense and inconvenience.",
      },
    },
    {
      id: "b6a",
      type: "header",
      data: { text: "Schedule of Outstanding Payments", level: 3 },
    },
    {
      id: "b6b",
      type: "table",
      data: {
        withHeadings: true,
        content: [
          ["Invoice", "Due date", "Amount (₹)"],
          ["INV-1021", "30 April 2024", "1,50,000"],
          ["INV-1047", "31 May 2024", "2,25,000"],
        ],
      },
    },
    {
      id: "b6c",
      type: "list",
      data: {
        style: "unordered",
        meta: {},
        items: [
          { content: "Copy of the agreement dated " + field("agreement_date"), meta: {}, items: [] },
          { content: "Statement of account and unpaid invoices", meta: {}, items: [] },
        ],
      },
    },
    {
      id: "b7",
      type: "paragraph",
      data: { text: `Yours faithfully,<br>${field("advocate_name")}<br>Advocate` },
    },
  ],
};

export const STATIC_VERSIONS = [
  {
    id: "v2",
    title: "Added recovery clause",
    created_at: "18 Nov 2026, 10:30 AM",
    user: "Demo User",
    email: "demo@example.com",
    version_context: {
      changes_made: [{ type: "added", text: "Clause 3 – notice period and consequences" }],
    },
  },
  {
    id: "v1",
    title: "Initial draft generated",
    created_at: "17 Nov 2026, 04:12 PM",
    user: "Demo User",
    email: "demo@example.com",
    version_context: { changes_made: [] },
  },
];

export type DraftStatus = "In progress" | "In review" | "Completed";

export const STATIC_DRAFT_LIST: {
  id: string;
  title: string;
  caseId: string;
  client: string;
  type: string;
  status: DraftStatus;
  progress: number;
  updated: string;
}[] = [
  { id: "d-101", title: "Legal Notice for Recovery of Dues", caseId: "CASE-2024-0142", client: "Ramesh Kumar", type: "Legal notice", status: "In progress", progress: 57, updated: "Today, 10:30 AM" },
  { id: "d-102", title: "Non-Disclosure Agreement", caseId: "CASE-2024-0139", client: "Meera Textiles LLP", type: "Agreement", status: "In review", progress: 92, updated: "Yesterday" },
  { id: "d-103", title: "Residential Lease Deed", caseId: "CASE-2024-0131", client: "Anita Desai", type: "Deed", status: "Completed", progress: 100, updated: "15 Nov 2026" },
  { id: "d-104", title: "Reply to Show Cause Notice", caseId: "CASE-2024-0128", client: "Vertex Logistics", type: "Reply", status: "In progress", progress: 34, updated: "12 Nov 2026" },
  { id: "d-105", title: "Special Power of Attorney", caseId: "CASE-2024-0120", client: "Suresh Nair", type: "Power of attorney", status: "Completed", progress: 100, updated: "8 Nov 2026" },
  { id: "d-106", title: "Affidavit of Name Change", caseId: "CASE-2024-0117", client: "Priya Sharma", type: "Affidavit", status: "In review", progress: 80, updated: "2 Nov 2026" },
];

export const STATIC_TEMPLATES = [
  { id: "t-1", name: "Legal Notice – Recovery of Money", category: "Notices", fields: 12, uses: 148, description: "Demand notice for outstanding dues with interest and timeline for payment." },
  { id: "t-2", name: "Mutual Non-Disclosure Agreement", category: "Agreements", fields: 18, uses: 96, description: "Two-way confidentiality agreement for business discussions." },
  { id: "t-3", name: "Residential Rental Agreement", category: "Agreements", fields: 22, uses: 210, description: "Eleven-month leave and licence agreement for residential premises." },
  { id: "t-4", name: "General Power of Attorney", category: "Deeds", fields: 14, uses: 63, description: "Authorises an agent to act on the principal's behalf in general matters." },
  { id: "t-5", name: "Affidavit – Name Change", category: "Affidavits", fields: 9, uses: 77, description: "Sworn statement declaring change of name for gazette publication." },
  { id: "t-6", name: "Vakalatnama", category: "Court filings", fields: 8, uses: 184, description: "Authorisation for an advocate to appear and plead on the client's behalf." },
  { id: "t-7", name: "Reply to Legal Notice", category: "Notices", fields: 15, uses: 52, description: "Point-wise rebuttal to a legal notice received by the client." },
  { id: "t-8", name: "Employment Agreement", category: "Agreements", fields: 26, uses: 88, description: "Terms of employment including compensation, IP and non-solicitation." },
];
