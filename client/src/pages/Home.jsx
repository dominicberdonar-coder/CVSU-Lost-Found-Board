import { useState, useEffect, useCallback } from 'react'
import SearchFilterBar from '../components/SearchFilterBar'
import ItemList from '../components/ItemList'
import api from '../api/axios'

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export default function Home() {
  const [filters, setFilters] = useState({ search: '', category: 'All', location: '', status: 'All' })
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [total, setTotal] = useState(0)

  const debouncedSearch = useDebounce(filters.search, 400)
  const debouncedLocation = useDebounce(filters.location, 400)

  const fetchItems = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
      if (filters.category && filters.category !== 'All') params.category = filters.category
      if (debouncedLocation.trim()) params.location = debouncedLocation.trim()
      if (filters.status && filters.status !== 'All') params.status = filters.status.toLowerCase()

      const { data } = await api.get('/items', { params })
      const itemList = Array.isArray(data) ? data : data.items || []
      setItems(itemList)
      setTotal(data.total ?? itemList.length)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load items. Please check your connection and try again.')
      setItems([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, filters.category, debouncedLocation, filters.status])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-cvsu-green mb-2">CVSU Lost &amp; Found Board</h1>
        <p className="text-gray-500 text-sm">
          Helping the CVSU community reconnect with their lost belongings.
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <SearchFilterBar filters={filters} onChange={setFilters} />
      </div>

      {/* Error */}
      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-6 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button onClick={fetchItems} className="font-semibold underline whitespace-nowrap">
            Retry
          </button>
        </div>
      )}

      {/* Count */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {loading ? 'Loading...' : `${total} item${total !== 1 ? 's' : ''} found`}
        </p>
      </div>

      {/* Items */}
      <ItemList items={items} loading={loading} />
    </div>
  )
}
