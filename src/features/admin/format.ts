const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });

export const formatRupees = (amount: number) => rupees.format(amount);
export const formatDate = (text: string) => date.format(new Date(text));
