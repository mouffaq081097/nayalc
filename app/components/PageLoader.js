// Fallback while a page without its own placeholder loads (app/loading.js): a quiet ink spinner
export default function PageLoader() {
  return (
    <div className="min-h-[60vh] bg-white flex items-center justify-center" aria-busy="true" aria-label="Loading">
      <div className="w-8 h-8 rounded-full animate-spin border-2 border-[#ececec] border-t-[#111114]" />
    </div>
  );
}
