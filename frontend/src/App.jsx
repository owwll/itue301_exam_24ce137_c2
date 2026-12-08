import { BrowserRouter } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-xl border border-slate-200 bg-white p-6 shadow-sm text-center">
          <h1 className="text-2xl font-bold text-slate-900">SwiftParcel</h1>
          <p className="mt-2 text-sm text-slate-600">
            Courier Booking &amp; Tracking System — Initialization Complete
          </p>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
