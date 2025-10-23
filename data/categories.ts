// const Categories = [
//   {
//     id: "order",
//     label: "Order tracking and Delivery.",
//     options: [
//       {
//         id: "order_status",
//         label: "Order Status",
//       },
//       {
//         id: "live_tracking",
//         label: "Live Tracking",
//       },
//       {
//         id: "delivery_partner",
//         label: "Delivery Partner",
//       },
//     ],
//   },
//   {
//     id: "offers_coupons",
//     label: "Offers and Coupons",
//   },
// ];

const Categories = [
  {
    id: "order",
    label: "📦 Order Tracking & Delivery",
    options: [
      { id: "order_status", label: "Order Status" },
      { id: "live_tracking", label: "Live Tracking" },
      // { id: "delivery_partner", label: "Delivery Partner Info" },
      { id: "cancel_order", label: "Cancel Order" },
      { id: "issue_placing_order", label: "Issue Placing Order" },
    ],
  },
  {
    id: "offers_coupons",
    label: "🏷️ Offers & Coupons",
    options: [
      { id: "available_offers", label: "Available Offers" },
      { id: "apply_coupon", label: "How to Apply Coupon" },
      { id: "failed_coupon", label: "Coupon Not Working" },
    ],
  },
  {
    id: "payment",
    label: "💳 Payment & Billing",
    options: [
      { id: "payment_failed", label: "Payment Failed" },
      { id: "refund_status", label: "Refund Status" },
      { id: "billing_issue", label: "Billing Issues" },
      { id: "payment_methods", label: "Available Payment Methods" },
    ],
  },
  {
    id: "account",
    label: "👤 My Account",
    options: [
      { id: "profile_update", label: "Update Profile" },
      { id: "change_address", label: "Change Address" },
      { id: "order_history", label: "View Order History" },
      { id: "logout", label: "Logout" },
    ],
  },
  {
    id: "support",
    label: "🛠️ Help & Support",
    options: [
      { id: "contact_agent", label: "Talk to Support Agent" },
      { id: "faq", label: "Frequently Asked Questions" },
      { id: "contact_us", label: "Contact Us" },
    ],
  },
];
