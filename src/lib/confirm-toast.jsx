"use client";

import toast from "react-hot-toast";

let nextId = 0;

// Promise-based confirmation rendered as a react-hot-toast custom toast, so
// destructive actions (leaving an event) use the same notification system as
// the rest of the app instead of a native window.confirm().
export default function confirmAction({
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
}) {
  return new Promise((resolve) => {
    const id = `confirm-${++nextId}`;
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      toast.dismiss(id);
      resolve(result);
    };

    toast.custom(
      () => (
        <div
          role="alertdialog"
          aria-label={title}
          className="w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-rose-400/25 bg-[#0b201a] p-5 text-left shadow-2xl shadow-black/40"
        >
          <p className="text-sm font-semibold text-white">{title}</p>
          {description && (
            <p className="mt-1.5 text-xs leading-5 text-gray-400">
              {description}
            </p>
          )}
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => finish(false)}
              className="rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-gray-300 transition hover:border-white/30 hover:text-white"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={() => finish(true)}
              className="rounded-lg bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-600"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      ),
      { id, duration: Infinity, position: "top-center" }
    );
  });
}
