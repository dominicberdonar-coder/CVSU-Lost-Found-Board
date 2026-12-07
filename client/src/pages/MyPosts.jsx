import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ItemForm from '../components/ItemForm'
import api from '../api/axios'

const statusColors = {
  lost: 'bg-red-100 text-red-700',
  found: 'bg-green-100 text-green-700',
  claimed: 'bg-gray-200 text-gray-600',
}

function ConfirmModal({ message, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
        <p className="text-gray-700 text-sm mb-5">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 text-sm text-white bg-red-500 rounded-lg hover:bg-red-600 disabled:opacity-50"
          >
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function MyPosts() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [claims, setClaims] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [savingEdit, setSavingEdit] = useState(false)
  const [editError, setEditError] = useState(null)

  const fetchMyItems = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await api.get('/items')
      const all = Array.isArray(data) ? data : data.items || []
      const mine = all.filter(item => {
        const ownerId = item.postedBy?._id || item.postedBy
        return ownerId === user.id
      })
      setItems(mine)

      const claimData = {}
      await Promise.all(mine.map(async (item) => {
        try {
          const res = await api.get(`/items/${item._id}`)
          claimData[item._id] = Array.isArray(res.data?.claims) ? res.data.claims : []
        } catch {
          claimData[item._id] = []
        }
      }))
      setClaims(claimData)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your posts. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [user.id])

  useEffect(() => {
    fetchMyItems()
  }, [fetchMyItems])

  const handleEditSubmit = async (formData) => {
    if (!editTarget) return
    setSavingEdit(true)
    setEditError(null)
    try {
      const { data } = await api.put(`/items/${editTarget._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setItems(prev => prev.map(i => i._id === editTarget._id ? data : i))
      setEditTarget(null)
    } catch (err) {
      setEditError(err.response?.data?.message || 'Failed to update item. Please try again.')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setError(null)
    try {
      await api.delete(`/items/${deleteTarget}`)
      setItems(prev => prev.filter(i => i._id !== deleteTarget))
      setDeleteTarget(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete item.')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-14 w-14 border-4 border-cvsu-green border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {deleteTarget && (
        <ConfirmModal
          message="Are you sure you want to delete this item? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      {/* Edit Modal */}
      {editTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4 py-6 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 max-w-xl w-full shadow-xl max-h-[90vh] overflow-y-auto my-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-cvsu-green">Edit Item</h2>
              <button
                type="button"
                onClick={() => { setEditTarget(null); setEditError(null) }}
                aria-label="Close edit modal"
                className="text-gray-400 hover:text-gray-600 text-xl leading-none px-2 py-1"
              >
                ✕
              </button>
            </div>
            {editError && (
              <div role="alert" className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">
                {editError}
              </div>
            )}
            <ItemForm
              initialData={editTarget}
              onSubmit={handleEditSubmit}
              loading={savingEdit}
              submitLabel="Save Changes"
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-cvsu-green">My Posts</h1>
          <p className="text-gray-500 text-sm mt-1">{items.length} item{items.length !== 1 ? 's' : ''} posted</p>
        </div>
        <button
          onClick={() => navigate('/post')}
          className="bg-cvsu-green text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-green-800 transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Post Item
        </button>
      </div>

      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-6 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button onClick={fetchMyItems} className="font-semibold underline whitespace-nowrap">Retry</button>
        </div>
      )}

      {items.length === 0 && !error ? (
        <div className="text-center py-20 text-gray-400">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-lg font-medium">No posts yet</p>
          <p className="text-sm mt-1">Start by posting a lost or found item.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {items.map(item => {
            const itemClaims = claims[item._id] || []
            const imageUrl = item.imageUrl ? `/uploads/${item.imageUrl}` : null

            return (
              <div key={item._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="flex flex-col sm:flex-row gap-4 p-5">
                  {/* Thumbnail */}
                  <div
                    onClick={() => navigate(`/items/${item._id}`)}
                    className="w-full sm:w-24 h-40 sm:h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 cursor-pointer"
                  >
                    {imageUrl ? (
                      <img src={imageUrl} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        onClick={() => navigate(`/items/${item._id}`)}
                        className="font-semibold text-gray-800 cursor-pointer hover:text-cvsu-green line-clamp-1"
                      >
                        {item.title}
                      </h3>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${statusColors[item.status] || statusColors.lost}`}>
                        {item.status?.charAt(0).toUpperCase() + item.status?.slice(1)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 break-words">{item.category} · {item.location}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : ''}
                    </p>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      {item.status !== 'claimed' && (
                        <>
                          <button
                            onClick={() => { setEditTarget(item); setEditError(null) }}
                            className="text-xs text-cvsu-green hover:text-green-900 font-medium flex items-center gap-1 transition-colors"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                          </button>
                          <span className="text-gray-200">|</span>
                        </>
                      )}
                      <button
                        onClick={() => setDeleteTarget(item._id)}
                        disabled={deleting}
                        className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                      </button>
                      <span className="text-gray-200">|</span>
                      <span className="text-xs text-gray-500">
                        {itemClaims.length} claim request{itemClaims.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Claims list */}
                {itemClaims.length > 0 && (
                  <div className="border-t border-gray-100 px-5 py-4 bg-gray-50">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Claim Requests</h4>
                    <div className="space-y-2">
                      {itemClaims.map(claim => (
                        <div key={claim._id} className="bg-white border border-gray-200 rounded-lg p-3">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-medium text-gray-700">
                              {claim.claimedBy?.name || 'Unknown user'}
                            </span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              claim.status === 'approved'
                                ? 'bg-green-100 text-green-700'
                                : claim.status === 'rejected'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {claim.status?.charAt(0).toUpperCase() + claim.status?.slice(1) || 'Pending'}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 break-words">{claim.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
