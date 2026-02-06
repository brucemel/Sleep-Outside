import { loadHeaderFooter, alertMessage, removeAllAlerts } from "./utils.mjs";
import CheckoutProcess from "./CheckoutProcess.mjs";

// Load the header and footer
loadHeaderFooter();

// Initialize the checkout process
const checkoutProcess = new CheckoutProcess("so-cart", "#order-summary");
checkoutProcess.init();

// Add event listener for zip code to calculate shipping/tax when entered
document.querySelector("#zip").addEventListener("blur", () => {
  checkoutProcess.calculateOrderTotal();
});

// Handle form submission
document
  .querySelector("#checkout-form")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    // Validate the form
    const myForm = document.forms[0];
    const chk_status = myForm.checkValidity();
    myForm.reportValidity();
    if (!chk_status) return;

    // Disable button to prevent double submission
    const submitBtn = document.querySelector("#checkout-btn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Processing...";

    // Remove any previous alerts
    removeAllAlerts();

    try {
      await checkoutProcess.checkout(e.target);

      // Redirect to success page
      window.location.href = "/checkout/success.html";
    } catch (err) {
      // Remove any previous alerts
      removeAllAlerts();

      if (err.name === "servicesError") {
        // The server sent back specific error messages
        const messages = err.message;
        if (typeof messages === "object") {
          // Handle object with multiple error messages
          Object.keys(messages).forEach((key) => {
            alertMessage(messages[key]);
          });
        } else {
          alertMessage(messages);
        }
      } else {
        alertMessage("There was an error processing your order. Please try again.");
      }

      // Re-enable button
      submitBtn.disabled = false;
      submitBtn.textContent = "Place Order";
    }
  });
