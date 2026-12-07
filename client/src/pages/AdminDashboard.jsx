import { useState, useEffect, useCallback } from 'react'
import api from '../api/axios'

const statusOptions = ['lost', 'found', 'claimed']
const statusColors = {
  lost: 'bg-red-100 text-red-700',
  found: 'bg-green-100 text-green-700',
  claimed: 'bg-gray-200 text-gray-600',
}
const claimStatusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

function ConfirmModal({ message, onConfirm, onCancel, confirmLabel = 'Confirm', confirmClass = 'bg-red-500 hover:bg-red-600' }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
        <p className="text-gray-700 text-sm mb-5">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
          <button onClick={onConfirm} className={`px-4 py-2 text-sm text-white rounded-lg ${confirmClass}`}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('items')
  const [items, setItems] = useState([])
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [modal, setModal] = useState(null)
  const [updatingStatus, setUpdatingStatus] = useState({})

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [itemsRes, claimsRes] = await Promise.all([
        api.get('/items'),
        api.get('/claims')
      ])
      const itemList = Array.isArray(itemsRes.data) ? itemsRes.data : itemsRes.data.items || []
      setItems(itemList)
      setClaims(Array.isArray(claimsRes.data) ? claimsRes.data : [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleDeleteItem = (itemId) => {
    setModal({
      message: 'Delete this item and its related claims? This cannot be undone.',
      onConfirm: async () => {
        try {
          await api.delete(`/items/${itemId}`)
          setItems(prev => prev.filter(i => i._id !== itemId))
          setClaims(prev => prev.filter(c => (c.item?._id || c.item) !== itemId))
        } catch (err) {
          setError(err.response?.data?.message || 'Failed to delete item.')
        }
        setModal(null)
      }
    })
  }

  const handleItemStatus = async (itemId, newStatus) => {
    setUpdatingStatus(s => ({ ...s, [itemId]: true }))
    setError(null)
    try {
      const { data } = await api.put(`/items/${itemId}`, { status: newStatus })
      setItems(prev => prev.map(i => i._id === itemId ? { ...i, status: data.status || newStatus } : i))
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update item status.')
    } finally {
      setUpdatingStatus(s => ({ ...s, [itemId]: false }))
    }
  }

  const handleClaimAction = (claimId, action) => {
    const label = action === 'approve' ? 'Approve' : 'Reject'
    const newStatus = action === 'approve' ? 'approved' : 'rejected'
    setModal({
      message: `${label} this claim?${action === 'approve' ? ' The item will be marked as claimed.' : ''}`,
      confirmLabel: label,
      confirmClass: action === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-500 hover:bg-red-600',
      onConfirm: async () => {
        try {
          const { data } = await api.put(`/claims/${claimId}`, { status: newStatus })
          const updatedClaim = data.claim
          setClaims(prev => prev.map(c => c._id === claimId ? { ...c, status: newStatus } : c))
          if (newStatus === 'approved') {
            const linkedItemId = updatedClaim?.item?._id || updatedClaim?.item
            if (linkedItemId) {
              setItems(prev => prev.map(i => i._id === linkedItemId ? { ...i, status: 'claimed' } : i))
            }
          }
        } catch (err) {
          setError(err.response?.data?.message || `Failed to ${action} claim.`)
        }
        setModal(null)
      }
    })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {modal && (
        <ConfirmModal
          message={modal.message}
          confirmLabel={modal.confirmLabel}
          confirmClass={modal.confirmClass}
          onConfirm={modal.onConfirm}
          onCancel={() => setModal(null)}
        />
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-cvsu-green">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Manage items and claim requests.</p>
      </div>

      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-6 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button onClick={fetchData} className="font-semibold underline whitespace-nowrap">Retry</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit mb-6">
        {['items', 'claims'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab
                ? 'bg-white text-cvsu-green shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
            {tab === 'items' && <span className="ml-2 text-xs text-gray-400">({items.length})</span>}
            {tab === 'claims' && <span className="ml-2 text-xs text-gray-400">({claims.length})</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-cvsu-green border-t-transparent"></div>
        </div>
      ) : activeTab === 'items' ? (
        <>
          {/* Mobile card list (fits phone screen with zero horizontal scrolling) */}
          <div className="md:hidden space-y-4">
            {items.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 py-10 text-center text-gray-400 text-sm">
                No items found.
              </div>
            ) : items.map(item => {
              const imageUrl = item.imageUrl ? `/uploads/${item.imageUrl}` : null
              return (
                <div key={item._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      {imageUrl ? (
                        <img src={imageUrl} alt={item.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No img</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-gray-800 break-words">{item.title}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{item.category} · {item.postedBy?.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <select
                      aria-label={`Status for ${item.title}`}
                      value={item.status}
                      onChange={e => handleItemStatus(item._id, e.target.value)}
                      disabled={updatingStatus[item._id]}
                      className={`text-xs font-medium px-2.5 py-1 rounded-full border-0 cursor-pointer focus:ring-2 focus:ring-cvsu-green focus:outline-none ${statusColors[item.status] || statusColors.lost}`}
                    >
                      {statusOptions.map(s => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleDeleteItem(item._id)}
                      className="text-red-500 hover:text-red-700 text-xs font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    {['Photo', 'Title', 'Category', 'Status', 'Posted By', 'Date', 'Actions'].map(col => (
                      <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-10 text-gray-400 text-sm">No items found.</td></tr>
                  ) : items.map(item => {
                    const imageUrl = item.imageUrl ? `/uploads/${item.imageUrl}` : null
                    return (
                      <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            {imageUrl ? (
                              <img src={imageUrl} alt={item.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm font-medium text-gray-800 line-clamp-2 max-w-[180px] block">
                            {item.title}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">{item.category}</td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Status for ${item.title}`}
                            value={item.status}
                            onChange={e => handleItemStatus(item._id, e.target.value)}
                            disabled={updatingStatus[item._id]}
                            className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer focus:ring-2 focus:ring-cvsu-green focus:outline-none ${statusColors[item.status] || statusColors.lost}`}
                          >
                            {statusOptions.map(s => (
                              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">
                          {item.postedBy?.name || item.postedBy?.email || 'Unknown'}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                          {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleDeleteItem(item._id)}
                            className="text-red-500 hover:text-red-700 transition-colors text-xs font-medium"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Mobile claim cards */}
          <div className="md:hidden space-y-4">
            {claims.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 py-10 text-center text-gray-400 text-sm">
                No claims found.
              </div>
            ) : claims.map(claim => (
              <div key={claim._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-800 break-words">
                    {claim.item?.title || 'Deleted item'}
                  </span>
                  <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap ${claimStatusColors[claim.status] || claimStatusColors.pending}`}>
                    {claim.status?.charAt(0).toUpperCase() + claim.status?.slice(1) || 'Pending'}
                  </span>
                </div>
                <p className="text-xs text-gray-500">By: {claim.claimedBy?.name || claim.claimedBy?.email || 'Unknown'}</p>
                <p className="text-xs text-gray-600 break-words">{claim.message}</p>
                <div className="flex items-center gap-4 pt-2 border-t border-gray-100">
                  {claim.status !== 'approved' && (
                    <button
                      onClick={() => handleClaimAction(claim._id, 'approve')}
                      className="text-xs text-green-600 hover:text-green-800 font-medium"
                    >
                      Approve
                    </button>
                  )}
                  {claim.status !== 'rejected' && (
                    <button
                      onClick={() => handleClaimAction(claim._id, 'reject')}
                      className="text-xs text-red-500 hover:text-red-700 font-medium"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Claims Table */}
          <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    {['Item', 'Claimed By', 'Message', 'Status', 'Actions'].map(col => (
                      <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {claims.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-10 text-gray-400 text-sm">No claims found.</td></tr>
                  ) : claims.map(claim => (
                    <tr key={claim._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium text-gray-800 max-w-[160px] block line-clamp-2">
                          {claim.item?.title || 'Deleted item'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">
                        {claim.claimedBy?.name || claim.claimedBy?.email || 'Unknown'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500 max-w-xs">
                        <p className="line-clamp-2">{claim.message}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${claimStatusColors[claim.status] || claimStatusColors.pending}`}>
                          {claim.status?.charAt(0).toUpperCase() + claim.status?.slice(1) || 'Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {claim.status !== 'approved' && (
                            <button
                              onClick={() => handleClaimAction(claim._id, 'approve')}
                              className="text-xs text-green-600 hover:text-green-800 font-medium transition-colors"
                            >
                              Approve
                            </button>
                          )}
                          {claim.status !== 'rejected' && (
                            <button
                              onClick={() => handleClaimAction(claim._id, 'reject')}
                              className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
