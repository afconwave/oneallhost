'use client';

import React, { useState, useEffect } from 'react';
import { Button, Badge } from '@oneallhost/ui';
import { Search, SlidersHorizontal, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useGeoCurrency, formatLocalPrice } from '../../lib/geoCurrency';

interface DomainSearchBarProps {
  mode?: 'register' | 'transfer';
  variant?: 'light' | 'dark-glass';
  autoFocus?: boolean;
}

export const DomainSearchBar: React.FC<DomainSearchBarProps> = ({
  mode = 'register',
  variant = 'light',
  autoFocus = false,
}) => {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const { geoConfig } = useGeoCurrency();
  const [searchedDomain, setSearchedDomain] = useState('');
  const [searchError, setSearchError] = useState('');

  const isDark = variant === 'dark-glass';

  const performSearch = async (searchTerm: string) => {
    const cleanQuery = searchTerm.toLowerCase().trim().replace(/^(https?:\/\/)?(www\.)?/, '');
    if (!cleanQuery || cleanQuery.length < 2) {
      setResults([]);
      setSearchedDomain('');
      return;
    }

    setIsSearching(true);
    setSearchError('');
    setSearchedDomain(cleanQuery);

    try {
      const apiUrl = `/api/domains/search?q=${encodeURIComponent(cleanQuery)}`;
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`Registry API returned status ${response.status}`);
      }

      const data = await response.json();
      if (data && Array.isArray(data.results)) {
        setResults(data.results);
      } else {
        setResults([]);
      }
    } catch (err: any) {
      console.error('[Domain Search Error]', err);
      setSearchError('Live registry check failed. Please check your connection.');
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (mode === 'transfer') {
      setResults([]);
      setSearchedDomain('');
      setIsSearching(false);
      return;
    }

    const clean = query.trim();
    if (!clean || clean.length < 2) {
      setResults([]);
      setSearchedDomain('');
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(() => {
      performSearch(clean);
    }, 380);

    return () => clearTimeout(timer);
  }, [query, mode]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) return;
    if (mode === 'transfer') {
      router.push(`/domains/transfer?domain=${encodeURIComponent(clean)}`);
      return;
    }
    performSearch(clean);
  };

  const handleQuickTld = (tld: string) => {
    const base = query ? query.split('.')[0] : 'mybrand';
    const newQuery = `${base}.${tld}`;
    setQuery(newQuery);
    if (mode === 'transfer') {
      router.push(`/domains/transfer?domain=${encodeURIComponent(newQuery)}`);
      return;
    }
    performSearch(newQuery);
  };

  return (
    <div className="w-full max-w-3xl mx-auto font-sans">
      {/* Search Bar */}
      <div
        className={`p-1.5 transition-all ${
          isDark
            ? 'bg-white/10 backdrop-blur-md rounded-full border border-white/15 focus-within:border-[#1B6FC9] focus-within:ring-2 focus-within:ring-[#1B6FC9]/40 shadow-2xl'
            : 'bg-white rounded-xl shadow-lg border border-[#DCDDD8] focus-within:ring-2 focus-within:ring-[#1B6FC9]'
        }`}
      >
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-1.5">
          <div className="relative flex-1 min-w-0 flex items-center">
            <Search
              className={`w-4 h-4 absolute left-4 pointer-events-none transition-colors ${
                isSearching ? 'text-[#7CB342] animate-pulse' : isDark ? 'text-white/60' : 'text-[#6B6E68]'
              }`}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === 'transfer'
                  ? 'Enter the domain you want to transfer (e.g. mybrand.com)'
                  : 'Type the domain you want (e.g. startup.cm, brand.com)...'
              }
              className={`w-full h-11 sm:h-12 pl-10 pr-24 sm:pr-32 text-xs sm:text-sm font-medium bg-transparent focus:outline-none ${
                isDark ? 'text-white placeholder:text-white/55' : 'text-[#111111] placeholder:text-[#6B6E68]'
              }`}
              autoFocus={autoFocus}
            />

            {/* Beast Mode Link */}
            <Link
              href="/domains/bulk-domain-search"
              title="Bulk Domain Search (Beast Mode)"
              className={`absolute right-2 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                isDark
                  ? 'text-blue-200 hover:bg-white/10 hover:text-white'
                  : 'text-[#0D3B85] hover:bg-[#F3F4F1]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Beast Mode</span>
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSearching}
            className={`h-11 sm:h-12 px-4 sm:px-6 font-bold text-xs sm:text-sm shrink-0 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-70 ${
              isDark
                ? 'rounded-full bg-white text-[#091F44] hover:bg-blue-50'
                : 'rounded-lg bg-[#0D3B85] hover:bg-[#1B6FC9] text-white'
            }`}
            aria-label={mode === 'transfer' ? 'Transfer domain' : 'Search domain'}
          >
            {isSearching ? (
              <span
                className={`w-4 h-4 border-2 border-t-transparent rounded-full animate-spin ${
                  isDark ? 'border-[#091F44]' : 'border-white'
                }`}
              />
            ) : (
              <>
                <Search className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">{mode === 'transfer' ? 'Transfer' : 'Search'}</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Popular TLD Chips (Live GeoCurrency) */}
      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-xs">
        {[
          { tld: 'com', price: 13.99 },
          { tld: 'cm', price: 37.99 },
          { tld: 'org', price: 14.99 },
          { tld: 'africa', price: 19.99 },
          { tld: 'io', price: 39.99 },
        ].map((chip) => (
          <button
            key={chip.tld}
            type="button"
            onClick={() => handleQuickTld(chip.tld)}
            className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors inline-flex items-center gap-1.5 text-xs cursor-pointer"
          >
            <span className="font-bold">.{chip.tld}</span>
            <span className="text-[#9CCC65] font-semibold">
              {formatLocalPrice(chip.price, geoConfig.currencyCode)}
            </span>
          </button>
        ))}

        <Link
          href="/domains/rentals"
          className="px-3 py-1 rounded-full bg-[#1B6FC9]/25 hover:bg-[#1B6FC9]/40 text-white border border-[#1B6FC9]/60 transition-colors inline-flex items-center gap-1 text-xs font-semibold"
        >
          <span>Staging Leases</span>
          <span className="text-[#9CCC65] font-bold">100% Rebate</span>
        </Link>
      </div>

      {searchError && (
        <div className="mt-3 p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-xs text-red-200 text-center">
          {searchError}
        </div>
      )}

      {results.length > 0 && (
        <div className="mt-5 space-y-2 text-left">
          <div className="flex items-center justify-between px-1 text-xs">
            <span className="font-bold text-white truncate">
              Results for &ldquo;{searchedDomain}&rdquo;
            </span>
            <span className="text-white/75 shrink-0 ml-2">{results.length} checked</span>
          </div>

          <div className="space-y-2">
            {results.map((res) => {
              const formattedPrice = formatLocalPrice(res.retailPriceUsd, geoConfig.currencyCode);
              return (
                <div
                  key={res.domainName}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 p-3 sm:p-4 rounded-xl bg-white border border-[#EBEBE7] shadow-md text-[#111111]"
                >
                  <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
                    <span className="text-sm sm:text-base font-bold text-[#111111] truncate">
                      {res.domainName}
                    </span>
                    {res.isAvailable ? (
                      <Badge variant="success" className="shrink-0 text-[10px] py-0.5 font-bold">
                        Available
                      </Badge>
                    ) : (
                      <Badge variant="neutral" className="shrink-0 text-[10px] py-0.5">
                        Taken
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-1 sm:pt-0 border-t border-gray-100 sm:border-t-0">
                    <div className="text-left sm:text-right">
                      <div className="text-sm sm:text-base font-bold text-[#0D3B85]">
                        {formattedPrice}
                      </div>
                      <div className="text-[10px] text-[#6B6E68]">/ year</div>
                    </div>

                    {res.isAvailable ? (
                      <Link
                        href={`/checkout?domain=${encodeURIComponent(res.domainName)}&amount=${res.retailPriceUsd}&country=${geoConfig.countryCode}`}
                      >
                        <Button
                          variant="primary"
                          size="sm"
                          className="bg-[#1B6FC9] hover:bg-[#0D3B85] px-4 py-1.5 font-bold text-xs rounded-full h-8 sm:h-9 whitespace-nowrap cursor-pointer"
                        >
                          <span>Register</span>
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="px-3 py-1 bg-gray-100 text-gray-400 font-bold text-xs rounded-full cursor-not-allowed border border-gray-200 h-8 sm:h-9"
                      >
                        Taken
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
