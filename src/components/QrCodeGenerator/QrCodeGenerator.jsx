import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  DENSE_BYTES,
  MAX_BYTES,
  byteLength,
  pickLevel,
  toFileName,
  toVcard,
} from "../../lib/qr";
import Icon from "../Icon";
import ActionButton from "./ActionButton";
import Sheet from "./Sheet";

// Large enough to keep dense codes sharp in the PNG.
const CANVAS_SIZE = 1280;

const MODES = [
  { id: "vcard", title: "Contact" },
  { id: "text", title: "Text" },
];
const MODE_KEY = "mode";

const EMPTY_CONTACT = { name: "", phone: "", email: "" };

const CONTACT_FIELDS = [
  { id: "name", title: "Name", type: "text", autoComplete: "name" },
  { id: "phone", title: "Phone", type: "tel", autoComplete: "tel" },
  { id: "email", title: "Email", type: "email", autoComplete: "email" },
];

const isMode = (id) => MODES.some((mode) => mode.id === id);

/** App shortcuts pass ?mode=, otherwise the last used tab opens. */
const getInitialMode = () => {
  const requested = new URLSearchParams(window.location.search).get("mode");
  if (isMode(requested)) return requested;
  try {
    const saved = localStorage.getItem(MODE_KEY);
    if (isMode(saved)) return saved;
  } catch {
    // Storage can be blocked; the default tab is fine.
  }
  return MODES[0].id;
};

const canPaste = Boolean(navigator.clipboard?.readText);

const canCopyImage =
  typeof ClipboardItem !== "undefined" && Boolean(navigator.clipboard?.write);

const canShareImage = Boolean(
  navigator.canShare?.({
    files: [new File([""], "qrcode.png", { type: "image/png" })],
  })
);

function QrCodeGenerator() {
  const [mode, setMode] = useState(getInitialMode);
  const [contact, setContact] = useState(EMPTY_CONTACT);
  const [text, setText] = useState("");
  const [label, setLabel] = useState("");
  const [printText, setPrintText] = useState(false);
  const [notice, setNotice] = useState("");
  const [done, setDone] = useState("");
  const [cleared, setCleared] = useState(null);
  const [sheetVisible, setSheetVisible] = useState(true);
  const canvasRef = useRef(null);
  const sheetRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!done) return undefined;
    const timer = setTimeout(() => setDone(""), 2000);
    return () => clearTimeout(timer);
  }, [done]);

  // Cleared text may be a secret, so it is kept for undo only briefly.
  useEffect(() => {
    if (!cleared) return undefined;
    const timer = setTimeout(() => setCleared(null), 8000);
    return () => clearTimeout(timer);
  }, [cleared]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setSheetVisible(entry.isIntersecting),
      // Ignore the strip that the action bar covers on phones.
      { threshold: 0.4, rootMargin: "0px 0px -90px 0px" }
    );
    observer.observe(sheetRef.current);
    return () => observer.disconnect();
  }, []);

  const isText = mode === "text";
  const hasData = isText
    ? text !== ""
    : Object.values(contact).some((value) => value.trim() !== "");
  const value = isText ? text : toVcard(contact);
  const bytes = byteLength(value);
  const level = pickLevel(bytes);
  const hasCode = hasData && Boolean(level);
  const fileName = `${isText ? toFileName(label) : "qrcode"}.png`;

  const canUndo = cleared?.mode === mode && !hasData;
  const fill = Math.min(bytes / MAX_BYTES, 1);

  const changeMode = (id) => {
    setMode(id);
    setNotice("");
    setDone("");
    try {
      // Only the tab is remembered, never the content.
      localStorage.setItem(MODE_KEY, id);
    } catch {
      // Storage can be blocked; the choice is just not remembered.
    }
  };

  const getPng = () =>
    new Promise((resolve, reject) => {
      canvasRef.current
        .querySelector("canvas")
        .toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("No image"))),
          "image/png"
        );
    });

  const handleSave = async () => {
    const url = URL.createObjectURL(await getPng());
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    setDone("save");
    // Some browsers read the blob after the click has returned.
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const handleCopy = async () => {
    try {
      // Safari needs the promise itself, not its result.
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": getPng() }),
      ]);
      setDone("copy");
    } catch {
      setNotice("Could not copy the image. Save it as PNG instead.");
    }
  };

  const handleShare = async () => {
    try {
      const file = new File([await getPng()], fileName, { type: "image/png" });
      await navigator.share({ files: [file] });
    } catch (error) {
      if (error.name !== "AbortError") {
        setNotice("Could not share the image. Save it as PNG instead.");
      }
    }
  };

  const handlePaste = async () => {
    try {
      setText(await navigator.clipboard.readText());
    } catch {
      // Access was refused: leave the field ready for a manual paste.
    }
    textRef.current?.focus();
  };

  const handleUndo = () => {
    if (isText) {
      setText(cleared.text);
      setLabel(cleared.label);
      setPrintText(cleared.printText);
    } else {
      setContact(cleared.contact);
    }
    setCleared(null);
  };

  const showSheet = () =>
    sheetRef.current.scrollIntoView({
      block: "center",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });

  const handleClear = () => {
    setCleared({ mode, contact, text, label, printText });
    if (isText) {
      setText("");
      setLabel("");
      setPrintText(false);
    } else {
      setContact(EMPTY_CONTACT);
    }
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-14 print:block">
      <div className="flex flex-col gap-5 print:hidden">
        <fieldset
          data-mode={mode}
          className="segments relative flex rounded-lg border border-edge bg-surface p-1"
        >
          <legend className="sr-only">What to put in the code</legend>
          <span aria-hidden="true" className="segments-thumb" />
          {MODES.map(({ id, title }) => (
            <label key={id} className="flex-1 cursor-pointer">
              <input
                type="radio"
                name="mode"
                value={id}
                checked={mode === id}
                onChange={() => changeMode(id)}
                className="peer sr-only"
              />
              <span className="relative flex min-h-[44px] items-center justify-center rounded-md font-medium text-muted transition-colors duration-200 hover:text-body peer-checked:text-ground peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {title}
              </span>
            </label>
          ))}
        </fieldset>

        <div key={mode} data-mode={mode} className="panel flex flex-col gap-5">
          {isText ? (
            <>
              <div>
                <div className="mb-1 flex min-h-[44px] items-center justify-between">
                  <label htmlFor="text" className="font-medium">
                    Text
                  </label>
                  {canPaste && text === "" && (
                    <button
                      type="button"
                      className="link-button -mr-3"
                      onClick={handlePaste}
                    >
                      <Icon name="paste" />
                      Paste
                    </button>
                  )}
                </div>
                {/* Spellcheck stays off: enhanced spellcheck can send typed secrets to a server. */}
                <textarea
                  id="text"
                  ref={textRef}
                  placeholder="Any text, link or key"
                  aria-describedby="text-info"
                  aria-invalid={!level}
                  rows={3}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  className="field field-auto break-all font-mono"
                />
                <div
                  aria-hidden="true"
                  className="mt-2 h-1 overflow-hidden rounded-full bg-line"
                >
                  <div
                    className={`meter ${level ? "bg-accent" : "bg-danger"}`}
                    style={{ transform: `scaleX(${fill})` }}
                  />
                </div>
                <p id="text-info" className="mt-2 text-sm text-muted">
                  {bytes} of {MAX_BYTES} bytes. The text never leaves your
                  browser and is not saved.
                </p>
              </div>
              <div>
                <label htmlFor="label" className="mb-2 block font-medium">
                  Label{" "}
                  <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id="label"
                  type="text"
                  aria-describedby="label-info"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  className="field"
                />
                <p id="label-info" className="mt-2 text-sm text-muted">
                  Printed above the code and used as the file name. It is not in
                  the code.
                </p>
              </div>
              <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={printText}
                  onChange={(e) => setPrintText(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-accent"
                />
                Also print the text under the code
              </label>
            </>
          ) : (
            CONTACT_FIELDS.map(({ id, title, type, autoComplete }) => (
              <div key={id}>
                <label htmlFor={id} className="mb-2 block font-medium">
                  {title}
                </label>
                <input
                  id={id}
                  type={type}
                  autoComplete={autoComplete}
                  value={contact[id]}
                  onChange={(e) =>
                    setContact({ ...contact, [id]: e.target.value })
                  }
                  className="field"
                />
              </div>
            ))
          )}
        </div>

        {hasData && !level && (
          <p role="alert" className="pop font-medium text-danger">
            Too long for one QR code. Shorten it by {bytes - MAX_BYTES} bytes.
          </p>
        )}

        {hasData && (
          <button
            type="button"
            className="link-button -ml-3 self-start"
            onClick={handleClear}
          >
            <Icon name="clear" />
            Clear
          </button>
        )}
        {canUndo && (
          <button
            type="button"
            className="pop link-button -ml-3 self-start"
            onClick={handleUndo}
          >
            <Icon name="undo" />
            Undo clear
          </button>
        )}
      </div>

      <div className="lg:sticky lg:top-8 print:static">
        <div ref={sheetRef}>
          <Sheet
            key={mode}
            value={hasCode ? value : ""}
            level={level}
            label={isText ? label.trim() : ""}
            text={isText && printText ? text : ""}
          />
        </div>

        {hasCode && (
          <>
            {bytes > DENSE_BYTES && (
              <p className="mt-4 text-sm text-muted print:hidden">
                This code is very dense. Print it on a full page and scan it
                once before you rely on it.
              </p>
            )}
            <div ref={canvasRef} hidden>
              <QRCodeCanvas
                value={value}
                size={CANVAS_SIZE}
                level={level}
                includeMargin
              />
            </div>
            <div className="action-bar fixed inset-x-0 bottom-0 z-10 border-t border-line bg-ground px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:mt-4 lg:border-0 lg:bg-transparent lg:p-0 print:hidden">
              {!sheetVisible && (
                <button
                  type="button"
                  className="show-code link-button absolute bottom-full right-4 mb-3 border border-edge bg-surface shadow-lg lg:hidden"
                  onClick={showSheet}
                >
                  <Icon name="down" />
                  Show code
                </button>
              )}
              <div className="mx-auto grid max-w-lg auto-cols-fr grid-flow-col gap-2 lg:max-w-none">
                <ActionButton
                  icon="print"
                  title="Print"
                  primary
                  onClick={() => window.print()}
                />
                <ActionButton
                  icon="download"
                  title="Save PNG"
                  doneTitle="Saved"
                  done={done === "save"}
                  onClick={handleSave}
                />
                {canCopyImage && (
                  <ActionButton
                    icon="copy"
                    title="Copy"
                    doneTitle="Copied"
                    done={done === "copy"}
                    onClick={handleCopy}
                  />
                )}
                {canShareImage && (
                  <ActionButton
                    icon="share"
                    title="Share"
                    onClick={handleShare}
                  />
                )}
              </div>
              <p
                role="status"
                className="text-center text-sm text-body [&:not(:empty):not(:has(.sr-only))]:pt-2"
              >
                {notice}
                {done && (
                  <span className="sr-only">
                    {done === "copy" ? "Image copied" : "Image saved"}
                  </span>
                )}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default QrCodeGenerator;
