import { Search } from "lucide-react";

function SearchBar({ searchTerm, onSearchChange, onSearchSubmit, darkMode }) {
  function handleSubmit(event) {
    event.preventDefault();

    if (searchTerm.trim()) {
      onSearchSubmit();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      {/* Search icon */}
      <Search
        size={20}
        className={`absolute left-3 top-1/2 -translate-y-1/2 ${
          darkMode ? "text-gray-400" : "text-gray-500"
        }`}
      />

      {/* Search input */}
      <input
        className={`w-full rounded-lg border py-2 pl-10 pr-12 focus:outline-none focus:ring-2 focus:ring-violet-500 ${
          darkMode
            ? "border-[#34363b] bg-[#1e1f22] text-white placeholder:text-[#9a9ca2]"
            : "border-gray-300 bg-white text-gray-900 placeholder-gray-400"
        }`}
        type="text"
        placeholder="Search games..."
        value={searchTerm}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      {/* Submit search */}
      <button
        type="submit"
        disabled={!searchTerm.trim()}
        aria-label="Search games"
        className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 transition ${
          darkMode
            ? "text-gray-400 hover:bg-[#34363b] hover:text-white"
            : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
        } disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Search size={17} />
      </button>
    </form>
  );
}

export default SearchBar;
