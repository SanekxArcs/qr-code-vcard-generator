import QrCodeApp from "../QrCodeGenerator/QrCodeGenerator";

function App() {
  return (
    <div className=" py-5 bg-gray-100 dark:bg-slate-900 dark:text-slate-100 text-slate-900 grid place-items-center min-h-screen print:block print:py-0 print:min-h-0 print:bg-white print:text-black">
      <div className="w-full mx-auto grid place-items-center print:block">
        <QrCodeApp />
      </div>
    </div>
  );
}

export default App;
