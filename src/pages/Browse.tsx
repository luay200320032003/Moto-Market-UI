import { useState, useEffect } from "react";
import { Motorcycle } from "../Entities/Motorcycle";
import { Link, useLocation } from "react-router-dom";
import { Search, Grid, List, SlidersHorizontal, Bike } from "lucide-react";
import { getStoredToken } from "../utils/auth";
import { Button } from "../Components/ui/button";
import { Input } from "../Components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../Components/ui/select";
import SearchFilters from "../Components/browse/SearchFilter";
import MotorcycleGrid from "../Components/browse/MotocycleGrid";
import MotorcycleList from "../Components/browse/MotocycleList";
import { getMotorcycles } from "../services/MotorcycleService";
import useSeo from "../hooks/useSeo";
import { BROWSE_SEO } from "../seo";

export default function Browse() {
  const location = useLocation();
  useSeo(BROWSE_SEO);
  const isLoggedIn = Boolean(getStoredToken());

  const PAGE_SIZE = 12;

  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);

  // Filter states — seed the keyword from a homepage search redirect (?search=...)
  const [searchQuery,  setSearchQuery] = useState(
    () => new URLSearchParams(location.search).get("search") ?? ""
  );
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);
  const [selectedMake, setSelectedMake] = useState(
    () => new URLSearchParams(location.search).get("make") ?? "all"
  );
  const [selectedCategory, setSelectedCategory] = useState("any");
  const [selectedCondition, setSelectedCondition] = useState("any");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);
  const [yearRange, setYearRange] = useState<[number, number]>([1990, 2030]);
  const [sortBy, setSortBy] = useState("newest");

  // Debounce free-text search so it doesn't fire a request on every keystroke
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Reset to page 1 whenever a server-side filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedMake, selectedCategory, priceRange, yearRange, debouncedQuery]);

  // Fetch a page from the API — search/make/category/year/price are now
  // filtered server-side, so this is a real search, not just page 1's contents.
  useEffect(() => {
    let cancelled = false;
    const fetchPage = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { motorcycles: bikes, hasNextPage: more } = await getMotorcycles({
          page: currentPage,
          pageSize: PAGE_SIZE,
          keyword: debouncedQuery || undefined,
          make: selectedMake !== "all" ? selectedMake : undefined,
          category: selectedCategory !== "any" ? selectedCategory : undefined,
          minYear: yearRange[0],
          maxYear: yearRange[1],
          minPrice: priceRange[0],
          maxPrice: priceRange[1],
        });
        if (cancelled) return;
        setMotorcycles(bikes);
        setHasNextPage(more);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load motorcycles");
        setMotorcycles([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    fetchPage();
    return () => { cancelled = true; };
  }, [currentPage, debouncedQuery, selectedMake, selectedCategory, priceRange, yearRange]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedMake("all");
    setSelectedCategory("any");
    setSelectedCondition("any");
    setPriceRange([0, 100000]);
    setYearRange([1990, 2024]);
    setSortBy("newest");
  };

  // make/category/keyword/price/year are now filtered server-side (see the
  // fetch effect above) — condition isn't supported by the backend search
  // yet, so it's still filtered here on whatever page came back.
  const pagedMotorcycles = motorcycles
    .filter((bike) => selectedCondition === "any" || bike.condition === selectedCondition)
    .sort((a, b) => {
      switch (sortBy) {
        case "price-low":    return (a.price || 0) - (b.price || 0);
        case "price-high":   return (b.price || 0) - (a.price || 0);
        case "year-new":     return (b.year || 0) - (a.year || 0);
        case "year-old":     return (a.year || 0) - (b.year || 0);
        case "mileage-low":  return (a.mileage || 0) - (b.mileage || 0);
        default:             return new Date(b.created_date!).getTime() - new Date(a.created_date!).getTime();
      }
    });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Browse Motorcycles
            </h1>
            <p className="text-gray-600">
              {isLoading
                ? "Loading…"
                : `${pagedMotorcycles.length} bike${pagedMotorcycles.length !== 1 ? "s" : ""} available${hasNextPage ? " · more on next page" : ""}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search motorcycles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="year-new">Year: Newest First</SelectItem>
                <SelectItem value="year-old">Year: Oldest First</SelectItem>
                <SelectItem value="mileage-low">Lowest Mileage</SelectItem>
              </SelectContent>
            </Select>

            {/* View Toggle */}
            <div className="flex border border-gray-300 rounded-lg">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="icon"
                onClick={() => setViewMode("grid")}
                className="rounded-r-none"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="icon"
                onClick={() => setViewMode("list")}
                className="rounded-l-none"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>

            {/* Mobile Filters Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden"
            >
              <SlidersHorizontal className="w-4 h-4 mr-2" /> Filters
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <Link to="/blog" className="text-sm font-medium text-red-600 hover:text-red-700 hover:underline">
          📚 New to motorcycles? Check out our Guides →
        </Link>
      </div>

      {isLoggedIn && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-slate-800 to-slate-700 px-4 py-2.5 shadow-md">
            <Bike className="h-4 w-4 text-white shrink-0" />
            <p className="text-sm font-medium text-white">Ready to sell your bike?</p>
            <Link
              to="/my-listings"
              className="rounded-lg bg-white/15 border border-white/20 px-3 py-1 text-xs font-bold text-white hover:bg-white/25 transition-colors whitespace-nowrap"
            >
              My Garage →
            </Link>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8">
        {/* Sidebar Filters - Desktop */}
        <div className="hidden md:block w-64 flex-shrink-0">
          <SearchFilters
            motorcycles={motorcycles}
            selectedMake={selectedMake}
            setSelectedMake={setSelectedMake}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedCondition={selectedCondition}
            setSelectedCondition={setSelectedCondition}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            yearRange={yearRange}
            setYearRange={setYearRange}
            onClearFilters={clearFilters}
          />
        </div>

        {/* Mobile Filters */}
        {showFilters && (
          <div className="md:hidden fixed inset-0 z-50 bg-white overflow-y-auto">
            <div className="p-4">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold">Filters</h2>
                <Button variant="ghost" onClick={() => setShowFilters(false)}>
                  Close
                </Button>
              </div>
              <SearchFilters
                motorcycles={motorcycles}
                selectedMake={selectedMake}
                setSelectedMake={setSelectedMake}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                selectedCondition={selectedCondition}
                setSelectedCondition={setSelectedCondition}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                yearRange={yearRange}
                setYearRange={setYearRange}
                onClearFilters={clearFilters}
              />
            </div>
          </div>
        )}

        {/* Results */}
        <div className="flex-1">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800 font-medium">⚠️ Error loading motorcycles:</p>
              <p className="text-red-700">{error}</p>
              <p className="text-sm text-red-600 mt-2">Check browser console for more details.</p>
            </div>
          )}
          
          {viewMode === "grid" ? (
            <MotorcycleGrid
              motorcycles={pagedMotorcycles}
              isLoading={isLoading}
            />
          ) : (
            <MotorcycleList
              motorcycles={pagedMotorcycles}
              isLoading={isLoading}
            />
          )}

          {/* Pagination */}
          {(currentPage > 1 || hasNextPage) && (
            <div className="flex items-center justify-between mt-8 w-full border-t border-gray-200 pt-6">
              <Button variant="outline" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                ← Prev
              </Button>
              <span className="text-sm text-gray-600">
                Page <span className="font-semibold text-gray-900">{currentPage}</span>
              </span>
              <Button variant="outline" disabled={!hasNextPage} onClick={() => setCurrentPage((p) => p + 1)}>
                Next →
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
