import { QRCodeSVG } from "qrcode.react";

/**
 * The page as it will be printed. On screen it is a paper card; in print it
 * takes the whole page and the code fills what the label and text leave free.
 */
function Sheet({ value, level, label, text }) {
  if (!value) {
    return (
      <div className="hidden aspect-square w-full place-items-center rounded-xl border border-dashed border-edge p-8 text-center text-muted lg:grid print:hidden">
        Your code appears here as you type.
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl bg-white p-3 text-black shadow-lg ring-1 ring-black/10 print:h-[99vh] print:max-w-none print:rounded-none print:p-0 print:shadow-none print:ring-0">
      {label && (
        <p className="w-full break-words px-3 pt-2 text-center text-xl font-semibold print:p-0">
          {label}
        </p>
      )}
      <QRCodeSVG
        value={value}
        level={level}
        includeMargin
        role="img"
        aria-label="QR code"
        className="h-auto w-full print:min-h-[90mm] print:flex-1"
      />
      {text && (
        <p className="line-clamp-6 w-full whitespace-pre-wrap break-all px-3 pb-2 font-mono text-xs print:line-clamp-none print:p-0">
          {text}
        </p>
      )}
    </div>
  );
}

export default Sheet;
