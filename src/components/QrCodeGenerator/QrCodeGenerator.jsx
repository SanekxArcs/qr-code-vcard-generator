import React, { useState } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";

// Byte capacity of the largest QR code (version 40), most error-resistant level first.
const LEVELS = [
  { level: "H", maxBytes: 1273 },
  { level: "Q", maxBytes: 1663 },
  { level: "M", maxBytes: 2331 },
  { level: "L", maxBytes: 2953 },
];
const MAX_BYTES = LEVELS[LEVELS.length - 1].maxBytes;

// The canvas is drawn larger than it is shown so dense codes stay sharp in the PNG.
const CANVAS_SIZE = 1280;

const MODES = [
  { id: "vcard", title: "vCard" },
  { id: "text", title: "Text" },
];

const byteLength = (value) => new TextEncoder().encode(value).length;

const toFileName = (label) =>
  label
    .trim()
    .replace(/[^\p{L}\p{N}_-]+/gu, "-")
    .replace(/^-+|-+$/g, "") || "qrcode";

function QrCodeApp() {
  const [mode, setMode] = useState("vcard");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [text, setText] = useState("");
  const [label, setLabel] = useState("");
  const [printText, setPrintText] = useState(false);

  const isText = mode === "text";
  const hasData = isText
    ? text !== ""
    : phone !== "" || name !== "" || email !== "";
  const value = isText
    ? text
    : `BEGIN:VCARD\nVERSION:3.0\nN:${name};;;;\nTEL:${phone}\nEMAIL:${email}\nEND:VCARD`;
  const bytes = byteLength(value);
  const level = LEVELS.find(({ maxBytes }) => bytes <= maxBytes)?.level;

  const handleDownloadPng = () => {
    const canvas = document.getElementById("qrcode");
    const downloadLink = document.createElement("a");
    downloadLink.href = canvas.toDataURL("image/png");
    downloadLink.download = `${isText ? toFileName(label) : "qrcode"}.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const handleReset = () => {
    if (isText) {
      setText("");
      setLabel("");
      setPrintText(false);
    } else {
      setEmail("");
      setName("");
      setPhone("");
    }
  };

  const inputStyle =
    "px-3 shadow py-2 rounded-md outline-none w-80 focus:ring-2 focus:ring-slate-400 hover:bg-slate-200 bg-slate-50 transition-all shadow text-slate-900 font-medium duration-300 hover:-translate-y-1 print:hidden";
  const btn =
    "px-4 py-2 shadow font-medium text-xl uppercase text-slate-100 bg-slate-700 rounded-md w-80 hover:bg-slate-200 hover:text-slate-700 hover:-translate-y-1 transition-all duration-300 print:hidden";

  return (
    <div className="flex flex-col items-center gap-3 print:h-[99vh] print:w-full">
      <h1 className="px-2 mb-5 text-4xl font-bold text-center text-slate-800 dark:text-slate-100 print:hidden">
        QR-Code Generator
      </h1>

      <fieldset className="flex w-80 gap-1 p-1 rounded-md shadow bg-slate-200 dark:bg-slate-800 print:hidden">
        <legend className="sr-only">QR code content</legend>
        {MODES.map(({ id, title }) => (
          <label key={id} className="flex-1 cursor-pointer">
            <input
              type="radio"
              name="mode"
              value={id}
              checked={mode === id}
              onChange={() => setMode(id)}
              className="sr-only peer"
            />
            <span className="block py-1 font-medium text-center transition-all duration-300 rounded peer-checked:bg-slate-700 peer-checked:text-slate-100 peer-focus-visible:ring-2 peer-focus-visible:ring-slate-400">
              {title}
            </span>
          </label>
        ))}
      </fieldset>

      {isText ? (
        <>
          {/* Spellcheck stays off: enhanced spellcheck can send typed secrets to a server. */}
          <textarea
            placeholder="Any text, link or key"
            aria-label="Text"
            aria-describedby="text-info"
            aria-invalid={!level}
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className={`${inputStyle} font-mono text-sm break-all`}
          />
          <input
            type="text"
            placeholder="Label (optional, not in the code)"
            aria-label="Label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            className={inputStyle}
          />
          <p
            id="text-info"
            className="text-sm w-80 text-slate-600 dark:text-slate-400 print:hidden"
          >
            {bytes} / {MAX_BYTES} bytes. The text never leaves your browser.
          </p>
        </>
      ) : (
        <>
          <input
            type="text"
            placeholder="Name"
            aria-label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputStyle}
          />
          <input
            type="text"
            placeholder="Phone"
            aria-label="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputStyle}
          />
          <input
            type="email"
            placeholder="Email"
            aria-label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputStyle}
          />
        </>
      )}

      {hasData && !level && (
        <p
          role="alert"
          className="font-medium text-red-700 w-80 dark:text-red-400 print:hidden"
        >
          Too long for one QR code. Shorten it by {bytes - MAX_BYTES} bytes.
        </p>
      )}

      {hasData && level && (
        <>
          {isText && label.trim() !== "" && (
            <p className="hidden text-xl font-bold text-center break-words print:block print:w-full">
              {label}
            </p>
          )}
          <div
            className="overflow-hidden transition-all duration-300 rounded-md shadow w-80 h-80 hover:-translate-y-1 print:hidden"
            onClick={handleDownloadPng}
          >
            <QRCodeCanvas
              id="qrcode"
              value={value}
              size={CANVAS_SIZE}
              style={{ width: "100%", height: "100%" }}
              fgColor="#000000"
              bgColor="#ffffff"
              level={level}
              includeMargin={true}
            />
          </div>
          {/* Print-only vector copy: fills the page space left by the label and text. */}
          <QRCodeSVG
            value={value}
            level={level}
            includeMargin={true}
            className="hidden print:block print:w-full print:h-auto print:flex-1 print:min-h-[90mm]"
          />
          {isText && printText && (
            <p className="hidden font-mono text-xs whitespace-pre-wrap break-all print:block print:w-full">
              {text}
            </p>
          )}
          {isText && (
            <label className="flex items-center gap-2 cursor-pointer w-80 print:hidden">
              <input
                type="checkbox"
                checked={printText}
                onChange={(e) => setPrintText(e.target.checked)}
                className="w-4 h-4 accent-slate-600"
              />
              Also print the text under the code
            </label>
          )}
          <button type="button" className={btn} onClick={handleDownloadPng}>
            Download PNG
          </button>
          <button type="button" className={btn} onClick={() => window.print()}>
            Print
          </button>
        </>
      )}

      {hasData && (
        <button type="button" className={btn} onClick={handleReset}>
          Clear
        </button>
      )}

      <h2 className="text-slate-700 dark:text-slate-400 print:hidden">
        by{" "}
        <a
          className="transition-all duration-300 hover:font-bold dark:hover:text-slate-200"
          href="https://github.com/SanekxArcs"
        >
          Sanekx Arcs
        </a>
      </h2>
    </div>
  );
}

export default QrCodeApp;
