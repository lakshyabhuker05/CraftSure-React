'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

/**
 * Custom React hook for fetching and interactively filtering/sorting ODOP craft records.
 */
export function useCrafts({ initialQuery = '', initialCategory = 'All', initialState = 'All' } = {}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState(initialQuery);
  const [stateFilter, setStateFilter] = useState(initialState);
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [giOnly, setGiOnly] = useState(false);
  const [sort, setSort] = useState('popular');

  const fetchProducts = useCallback(async (params = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/products${params}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load crafts.');
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message || 'Unable to load crafts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const states = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.state))).sort()],
    [products]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category))).sort()],
    [products]
  );

  const filtered = useMemo(() => {
    let list = [...products];
    if (q.trim()) {
      const term = q.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.district.toLowerCase().includes(term) ||
          p.state.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term) ||
          (p.materials || []).some((m) => m.toLowerCase().includes(term))
      );
    }
    if (stateFilter !== 'All') list = list.filter((p) => p.state === stateFilter);
    if (categoryFilter !== 'All') list = list.filter((p) => p.category === categoryFilter);
    if (giOnly) list = list.filter((p) => Boolean(p.giRecordId));

    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'newest') {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      list.sort((a, b) => (b.views || 0) - (a.views || 0));
    }
    return list;
  }, [products, q, stateFilter, categoryFilter, giOnly, sort]);

  return {
    products,
    filtered,
    loading,
    error,
    states,
    categories,
    q,
    setQ,
    stateFilter,
    setStateFilter,
    categoryFilter,
    setCategoryFilter,
    giOnly,
    setGiOnly,
    sort,
    setSort,
    refetch: fetchProducts,
  };
}
