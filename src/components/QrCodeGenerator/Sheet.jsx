import { QRCodeSVG } from "qrcode.react";

/**
 * The page as it will be printed. On screen it is a paper card; in print it
 * takes the whole page and the code fills what the label and text leave free.
 */
function Sheet({ value, level, label, text }) {
  if (!value) {
    return (
      <div className="hidden aspect-square w-full place-items-center rounded-xl border border-dashed border-edge bg-surface p-8 text-center text-muted lg:grid print:hidden">
        <div className="flex flex-col items-center gap-6">
          <svg
            viewBox="0 0 21 21"
            width="112"
            height="112"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            aria-hidden="true"
            className="finders"
          >
            {[
              [0, 0],
              [14, 0],
              [0, 14],
            ].map(([x, y]) => (
              <g key={`${x}-${y}`}>
                <rect x={x + 0.5} y={y + 0.5} width="6" height="6" rx="1" />
                <rect
                  x={x + 2.5}
                  y={y + 2.5}
                  width="2"
                  height="2"
                  rx="0.4"
                  fill="currentColor"
                />
              </g>
            ))}
          </svg>
          Your code appears here as you type.
        </div>
      </div>
    );
  }

  return (
    <div className="sheet mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl bg-white p-3 pb-4 text-black shadow-lg ring-1 ring-black/10 print:h-[99vh] print:max-w-none print:rounded-none print:p-0 print:shadow-none print:ring-0">
      {label && (
        <div className="unfold w-full">
          <p className="break-words px-3 pt-2 text-center text-xl font-semibold print:p-0">
            {label}
          </p>
        </div>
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
        <div className="unfold w-full">
          <p className="line-clamp-6 whitespace-pre-wrap break-all px-3 font-mono text-xs print:line-clamp-none print:p-0">
            {text}
          </p>
        </div>
      )}
    </div>
  );
}

export default Sheet;
