const initialState = [
  {
    id: 1,
    type: "bot",
    message: "Hi There. How can i help you today.",
    options: [
      {
        id: "order_status",
        label: "Order Status",
      },
    ],
  },
];

const chatBotMessages = [
  {
    id: 1,
    type: "user",
    query: "order_status",
  },
  {
    id: 2,
    type: "bot",
    message:
      "Your order #12345 is out for delivery. Expected delivery: Today, 5:30 PM.",
  },
];

const cancelOrder = {};
