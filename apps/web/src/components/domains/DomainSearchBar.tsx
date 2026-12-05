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

  return (
    <div className="w-full max-w-2xl mx-auto font-sans">
      {/* Flat, Compact Domain Search Field */}
      <div
        className={`rounded-md border transition-colors ${
          isDark
            ? 'bg-white border-white/25 focus-within:border-[#7CB342]'
            : 'bg-white border-[#DCDDD8] focus-within:border-[#0D3B85]'
        }`}
      >
        <form onSubmit={handleSearchSubmit} className="flex items-center">
          <div className="relative flex-1 min-w-0 flex items-center">
            <Search
              className={`w-4 h-4 absolute left-3 pointer-events-none transition-colors ${
                isSearching ? 'text-[#7CB342] animate-pulse' : 'text-[#6B6E68]'
              }`}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === 'transfer'
                  ? 'Enter domain to transfer (e.g. mybrand.com)'
                  : 'Search domain name (e.g. startup.cm, brand.com)...'
              }
              className="w-full h-10 pl-9 pr-24 sm:pr-28 text-xs sm:text-sm font-medium bg-transparent text-[#111111] placeholder:text-[#6B6E68] focus:outline-none"
              autoFocus={autoFocus}
            />

            <Link
              href="/domains/bulk-domain-search"
              title="Bulk Domain Search"
              className="absolute right-1.5 inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold text-[#0D3B85] hover:bg-[#F3F4F1] transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bulk</span>
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSearching}
            className="h-10 px-4 sm:px-5 font-bold text-xs sm:text-sm bg-[#0D3B85] hover:bg-[#1B6FC9] text-white rounded-r-[5px] shrink-0 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-70"
            aria-label={mode === 'transfer' ? 'Transfer domain' : 'Search domain'}
          >
            {isSearching ? (
              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Search className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">{mode === 'transfer' ? 'Transfer' : 'Search'}</span>
              </>
            )}
          </button>
        </form>
      </div>

      {searchError && (
        <div className="mt-3 p-3 rounded-md bg-red-950/80 border border-red-500/40 text-xs text-red-200 text-center">
          {searchError}
        </div>
      )}

      {results.length > 0 && (
        <div className="mt-4 space-y-2 text-left">
          <div className="flex items-center justify-between px-1 text-xs">
            <span className="font-bold text-white truncate">
              Results for &ldquo;{searchedDomain}&rdquo;
            </span>
            <span className="text-white/75 shrink-0 ml-2">{results.length} checked</span>
          </div>

          <div className="space-y-1.5">
            {results.map((res) => {
              const formattedPrice = formatLocalPrice(res.retailPriceUsd, geoConfig.currencyCode);
              return (
                <div
                  key={res.domainName}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 p-3 rounded-md bg-white border border-[#EBEBE7] text-[#111111]"
                >
                  <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
                    <span className="text-sm font-bold text-[#111111] truncate">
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
                      <div className="text-sm font-bold text-[#0D3B85]">{formattedPrice}</div>
                      <div className="text-[10px] text-[#6B6E68]">/ year</div>
                    </div>

                    {res.isAvailable ? (
                      <Link
                        href={`/checkout?domain=${encodeURIComponent(res.domainName)}&amount=${res.retailPriceUsd}&country=${geoConfig.countryCode}`}
                      >
                        <Button
                          variant="primary"
                          size="sm"
                          className="bg-[#0D3B85] hover:bg-[#1B6FC9] px-3.5 py-1.5 font-bold text-xs rounded-md h-8 whitespace-nowrap cursor-pointer"
                        >
                          <span>Register</span>
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="px-3 py-1 bg-gray-100 text-gray-400 font-bold text-xs rounded-md cursor-not-allowed border border-gray-200 h-8"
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
