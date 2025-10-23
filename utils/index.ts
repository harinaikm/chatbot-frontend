export function getCurrentTime() {
  const now = new Date();
  let hours = now.getHours();
  const minutes = now.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12 || 12; // convert to 12-hour format
  const formattedMinutes = minutes.toString().padStart(2, "0");

  return `${hours}:${formattedMinutes} ${ampm}`;
}

export const delay = (ms: number) => {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      resolve("promise resolved");
    }, ms)
  );
};

export const getInputText = (type: string) => {
  switch (type) {
    case "product_not_available":
      return "Please type out the brand and name of the product, and we will try our best to make it available on zippy.";
    case "enter_wrong_item_name":
      return "Please type out the brand and name of the product that you received instead:";

    default:
      break;
  }
};
