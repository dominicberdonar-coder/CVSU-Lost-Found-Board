import { useNavigate } from 'react-router-dom'

// Milestone 3: uses item.imageUrl (renamed from item.photo per M3 spec)

const categoryColors = {
  Electronics: 'bg-blue-100 text-blue-800',
  Clothing: 'bg-purple-100 text-purple-800',
  Accessories: 'bg-pink-100 text-pink-800',
  Books: 'bg-yellow-100 text-yellow-800',
  'IDs & Cards': 'bg-orange-100 text-orange-800',
  Others: 'bg-gray-100 text-gray-700',
}

const statusColors = {
  lost: 'bg-red-100 text-red-700',
  found: 'bg-green-100 text-green-700',
  claimed: 'bg-gray-200 text-gray-600',
}

export default function ItemCard({ item }) {
  const navigate = useNavigate()

  // M3: field is now imageUrl instead of photo
  const imgSrc = item.imageUrl ? `/uploads/${item.imageUrl}` : null

  return (
    <div
      onClick={() => navigate(`/items/${item._id}`)}
      className="bg-white rounded-xl shadow hover:shadow-md transition-shadow cursor-pointer overflow-hidden border border-gray-100 group"
    >
      {/* Image */}
      <div className="h-44 bg-gray-100 overflow-hidden flex items-center justify-center">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400">
            <svg className="w-14 h-14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs mt-1">No Image</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 leading-snug flex-1">
            {item.title}
          </h3>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${statusColors[item.status] || statusColors.lost}`}>
            {item.status?.charAt(0).toUpperCase() + item.status?.slice(1)}
          </span>
        </div>

        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-2 ${categoryColors[item.category] || categoryColors.Others}`}>
          {item.category}
        </span>

        <div className="flex items-center gap-1 text-gray-500 text-xs mt-1">
          <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="truncate">{item.location}</span>
        </div>

        {/* dateReported badge */}
        {item.dateReported && (
          <div className="text-xs text-gray-400 mt-2">
            Reported: {new Date(item.dateReported).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  )
}
