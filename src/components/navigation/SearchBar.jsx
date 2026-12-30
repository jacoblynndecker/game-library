import { Search } from "lucide-react";

function SearchBar({ searchTerm, onSearchChange, onSearchSubmit }) {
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
        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
      />

      {/* Search input */}
      <input
        className="input w-full py-2 pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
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
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted hover-bg-surface hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Search size={17} />
      </button>
    </form>
  );
}

export default SearchBar;
