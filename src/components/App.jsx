import { applyUpdate, install, usePwa } from "../pwa";
import madeByDark from "../assets/made-by-on-dark.svg";
import madeByLight from "../assets/made-by-on-light.svg";
import Icon from "./Icon";
import QrCodeGenerator from "./QrCodeGenerator/QrCodeGenerator";

function App() {
  const { offlineReady, waitingWorker, installPrompt, showIosHint } = usePwa();

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-[max(1.25rem,env(safe-area-inset-left))] pt-[env(safe-area-inset-top)] print:block print:min-h-0 print:max-w-none print:p-0">
      {waitingWorker && (
        <div
          role="status"
          className="banner sticky top-2 z-20 mt-2 flex flex-wrap items-center justify-between gap-x-4 rounded-lg border border-accent bg-surface py-1 pl-4 pr-1 text-sm print:hidden"
        >
          <span className="py-2">
            A new version is ready. Updating clears what you typed.
          </span>
          <button
            type="button"
            className="link-button text-accent"
            onClick={applyUpdate}
          >
            Update
          </button>
        </div>
      )}

      <header className="flex min-h-[44px] items-center justify-between gap-4 pb-6 pt-6 lg:pb-12 lg:pt-10 print:hidden">
        <h1 className="text-[1.75rem] font-heading leading-[1.12] tracking-[-0.045em] lg:text-5xl">
          QR Code Generator
        </h1>
        {installPrompt && (
          <button
            type="button"
            className="pop link-button shrink-0 border border-edge bg-surface hover:border-accent"
            onClick={install}
          >
            <Icon name="download" />
            Install
          </button>
        )}
      </header>

      <main className="flex-1 print:block">
        <QrCodeGenerator />
      </main>

      <footer className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line py-6 text-sm text-muted print:hidden">
        <p>
          {offlineReady
            ? "Works offline on this device."
            : "Runs in your browser."}
          {showIosHint && " To install, tap Share, then Add to Home Screen."}
        </p>
        <a
          href="https://github.com/SanekxArcs"
          className="inline-flex min-h-[44px] items-center rounded"
        >
          <picture>
            <source
              srcSet={madeByLight}
              media="(prefers-color-scheme: light)"
            />
            <img
              src={madeByDark}
              alt="Made by Sanekx Arcs"
              width="164"
              height="24"
            />
          </picture>
        </a>
      </footer>
    </div>
  );
}

export default App;
