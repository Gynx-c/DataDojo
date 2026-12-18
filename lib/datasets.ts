export type Dataset = {
  id: string;
  title: string;
  industry: string;
  format: string;
  description: string;
  columns: string[];
  rows: Array<Array<string | number>>;
};

export const datasets: Dataset[] = [
  {
    id: "retail-sales",
    title: "Retail sales snapshot",
    industry: "E-commerce",
    format: "CSV",
    description: "Sales amounts, products, regions, and quarters from a small shop.",
    columns: ["order_id", "region", "product", "amount", "quarter"],
    rows: [[1001, "North", "Laptop", 1200, "Q1"], [1002, "South", "Monitor", 450, "Q1"], [1003, "West", "Laptop", 1640, "Q2"], [1004, "North", "Keyboard", 120, "Q2"], [1005, "South", "Laptop", 980, "Q2"]],
  },
  {
    id: "hr-attrition",
    title: "Employee retention sample",
    industry: "Human resources",
    format: "CSV",
    description: "Sample employee tenure, departments, satisfaction, and whether employees left.",
    columns: ["employee_id", "department", "tenure_years", "satisfaction", "attrition"],
    rows: [[201, "Sales", 1.2, 2, "Yes"], [202, "Engineering", 5.8, 4, "No"], [203, "Support", 2.1, 3, "No"], [204, "Sales", 0.7, 1, "Yes"], [205, "Finance", 7.4, 4, "No"]],
  },
  {
    id: "lending-trends",
    title: "Bank lending trends",
    industry: "Finance",
    format: "CSV",
    description: "Sample loan applications with loan amounts, interest rates, terms, and decisions.",
    columns: ["loan_id", "segment", "principal", "apr", "term_months", "status"],
    rows: [[301, "Personal", 8000, 8.4, 36, "Approved"], [302, "Auto", 18500, 6.2, 60, "Approved"], [303, "Small business", 42000, 11.1, 48, "Review"], [304, "Personal", 3500, 14.2, 24, "Declined"], [305, "Auto", 22000, 5.9, 72, "Approved"]],
  },
  {
    id: "web-funnel",
    title: "Website funnel analysis",
    industry: "Marketing",
    format: "CSV",
    description: "Daily visits, sign-ups, and purchases from different marketing channels.",
    columns: ["date", "channel", "sessions", "signups", "purchases"],
    rows: [["2026-05-01", "Search", 1200, 96, 31], ["2026-05-01", "Email", 540, 81, 42], ["2026-05-02", "Social", 980, 49, 12], ["2026-05-02", "Search", 1320, 105, 38], ["2026-05-03", "Email", 610, 91, 47]],
  },
  {
    id: "inventory-health",
    title: "Inventory health",
    industry: "Operations",
    format: "CSV",
    description: "How much stock is available, when to reorder, and how long suppliers take to deliver.",
    columns: ["sku", "category", "on_hand", "reorder_at", "lead_days"],
    rows: [["A-104", "Audio", 18, 20, 9], ["B-228", "Office", 74, 30, 5], ["C-019", "Computer", 6, 12, 14], ["D-510", "Audio", 42, 15, 7], ["E-332", "Office", 11, 18, 4]],
  },
  {
    id: "support-queue",
    title: "Customer support queue",
    industry: "Support",
    format: "CSV",
    description: "Support requests, their response and resolution times, and customer ratings.",
    columns: ["ticket_id", "issue", "priority", "first_response_min", "resolution_hr", "csat"],
    rows: [[501, "Billing", "High", 12, 2.4, 5], [502, "Login", "Medium", 38, 5.1, 4], [503, "Delivery", "Low", 95, 22, 3], [504, "Billing", "Medium", 24, 3.2, 5], [505, "Technical", "High", 8, 1.7, 4]],
  },
];
