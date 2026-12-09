// jsdom has no <dialog> methods. A small stand-in with the parts the app
// relies on: showModal()/close() toggle `open`, close() fires "close" a
// moment later (as browsers do: the event is queued as a task, so it can
// arrive after the dialog has been opened again), and Escape fires a
// cancelable "cancel" and then closes. It doesn't trap focus
// or draw a backdrop; real browsers do, and that is checked by hand.

const escapeHandlers = new WeakMap<
  HTMLDialogElement,
  (e: KeyboardEvent) => void
>();

export function installDialogShim() {
  const proto = HTMLDialogElement.prototype;
  if (typeof proto.showModal === "function") return;

  proto.show = function show(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };

  proto.showModal = function showModal(this: HTMLDialogElement) {
    if (this.open) return;
    this.setAttribute("open", "");
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const cancel = new Event("cancel", { cancelable: true });
      if (this.dispatchEvent(cancel)) this.close();
    };
    escapeHandlers.set(this, onKeyDown);
    this.ownerDocument.addEventListener("keydown", onKeyDown);
  };

  proto.close = function close(this: HTMLDialogElement, returnValue?: string) {
    if (!this.open) return;
    if (returnValue !== undefined) this.returnValue = returnValue;
    this.removeAttribute("open");
    const onKeyDown = escapeHandlers.get(this);
    if (onKeyDown) this.ownerDocument.removeEventListener("keydown", onKeyDown);
    setTimeout(() => this.dispatchEvent(new Event("close")), 0);
  };
}
