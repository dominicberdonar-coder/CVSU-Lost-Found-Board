import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ClaimForm from '../components/ClaimForm'
import api from '../api/axios'

const categoryColors = {
  Electronics: 'bg-blue-100 text-blue-800',
  Clothing: 'bg-purple-100 text-purple-800',
  Accessories: 'bg-pink-100 text-pink-800',
  Books: 'bg-yellow-100 text-yellow-800',
  'IDs & Cards': 'bg-orange-100 text-orange-800',
  Others: 'bg-gray-100 text-gray-700',
}

const statusColors = {
  lost: 'bg-red-100 text-red-700 border-red-200',
  found: 'bg-green-100 text-green-700 border-green-200',
  claimed: 'bg-gray-100 text-gray-600 border-gray-200',
}

export default function ItemDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchItem = useCallback(async () => {
    try {
      const { data } = await api.get(`/items/${id}`)
      setItem(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Item not found or has been removed.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchItem()
  }, [fetchItem])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-14 w-14 border-4 border-cvsu-green border-t-transparent"></div>
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 text-lg mb-4">{error || 'Item not found.'}</p>
        <button
          onClick={() => navigate('/')}
          className="bg-cvsu-green text-white px-6 py-2 rounded-lg hover:bg-green-800 transition-colors"
        >
          Back to Home
        </button>
      </div>
    )
  }

  const isOwner = user && (
    item.postedBy?._id === user.id ||
    item.postedBy === user.id
  )
  const imageUrl = item.imageUrl ? `/uploads/${item.imageUrl}` : null
  const displayDate = item.dateReported || item.createdAt
  const formattedDate = displayDate
    ? new Date(displayDate).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Unknown date'

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-cvsu-green mb-6 transition-colors text-sm font-medium"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Image */}
        <div className="rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center min-h-64">
          {imageUrl ? (
            <img src={imageUrl} alt={item.title} className="w-full h-auto object-cover max-h-96" />
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-400 py-16">
              <svg className="w-20 h-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="mt-2 text-sm">No photo available</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="min-w-0">
          {/* Status & Category */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${statusColors[item.status] || statusColors.lost}`}>
              {item.status?.charAt(0).toUpperCase() + item.status?.slice(1)}
            </span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${categoryColors[item.category] || categoryColors.Others}`}>
              {item.category}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-gray-800 mb-3 break-words">{item.title}</h1>

          <p className="text-gray-600 text-sm mb-5 leading-relaxed break-words whitespace-pre-line">{item.description}</p>

          {/* Meta info */}
          <div className="space-y-2 mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="break-words">{item.location}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>Posted by: <span className="font-medium text-gray-700">{item.postedBy?.name || 'Unknown'}</span></span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Reported: {formattedDate}</span>
            </div>
          </div>

          {/* Claim / Owner section */}
          {user ? (
            isOwner ? (
              <div className="bg-cvsu-green/5 border border-cvsu-green/20 rounded-xl p-4 text-sm text-cvsu-green font-medium">
                ✓ This is your post.
              </div>
            ) : item.status === 'claimed' ? (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-500">
                This item has already been claimed.
              </div>
            ) : (
              <ClaimForm itemId={item._id} />
            )
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-500 text-center">
              <Link to="/login" className="text-cvsu-green font-medium hover:underline">Sign in</Link> to submit a claim.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
