const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Accessories', 'Books', 'IDs & Cards', 'Others']
const STATUSES = ['All', 'Lost', 'Found', 'Claimed']

export default function SearchFilterBar({ filters, onChange }) {
  const handleChange = (field, value) => {
    onChange({ ...filters, [field]: value })
  }

  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.location) ||
    (filters.category && filters.category !== 'All') ||
    (filters.status && filters.status !== 'All')

  const handleReset = () => {
    onChange({ search: '', category: 'All', location: '', status: 'All' })
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        {/* Search */}
        <div className="lg:col-span-4 relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search items..."
            value={filters.search || ''}
            onChange={e => handleChange('search', e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cvsu-green focus:border-transparent"
          />
        </div>

        {/* Category */}
        <div className="lg:col-span-3">
          <select
            aria-label="Filter by category"
            value={filters.category || 'All'}
            onChange={e => handleChange('category', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cvsu-green focus:border-transparent bg-white"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
          </select>
        </div>

        {/* Location */}
        <div className="lg:col-span-3 relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <input
            type="text"
            placeholder="Location..."
            value={filters.location || ''}
            onChange={e => handleChange('location', e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cvsu-green focus:border-transparent"
          />
        </div>

        {/* Status + Clear */}
        <div className="lg:col-span-2 flex gap-2">
          <select
            aria-label="Filter by status"
            value={filters.status || 'All'}
            onChange={e => handleChange('status', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cvsu-green focus:border-transparent bg-white"
          >
            {STATUSES.map(s => <option key={s} value={s}>{s === 'All' ? 'All Status' : s}</option>)}
          </select>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              title="Clear filters"
              className="px-3 py-2 text-xs font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 whitespace-nowrap"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
