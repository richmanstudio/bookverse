export function Footer() {
  return (
    <footer className="bg-black text-white border-t-3 border-black py-10">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="font-heading font-black text-xl">BOOKVERSE</div>
        <p className="font-body text-sm text-gray-400">
          © 2026 BookVerse. Сделано с любовью к книгам.
        </p>
        <div className="flex gap-6 font-body text-sm text-gray-400">
          <span className="cursor-pointer hover:text-white transition-colors">О проекте</span>
          <span className="cursor-pointer hover:text-white transition-colors">Помощь</span>
          <span className="cursor-pointer hover:text-white transition-colors">Политика</span>
        </div>
      </div>
    </footer>
  )
}
