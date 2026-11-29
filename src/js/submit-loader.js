/* START: KATCODE / SUBMIT LOADER CONTROLLER */
window.KATCODESubmitLoader = {
  set(button, loading, label = "Submitting...") {
    const loader = button.querySelector(
      "[data-katcode-submit-loader]"
    );

    if (!loader) {
      throw new Error("Submit loader not found");
    }

    const text = loader.querySelector(
      ".kc-submit-loader-label"
    );

    const normalText = button.querySelector(
      "[data-katcode-submit-label]"
    );

    if (text) text.textContent = label;
    if (normalText) normalText.hidden = loading;

    loader.hidden = !loading;
    button.disabled = loading;
    button.setAttribute("aria-busy", String(loading));
  }
};
/* END: KATCODE / SUBMIT LOADER CONTROLLER */
