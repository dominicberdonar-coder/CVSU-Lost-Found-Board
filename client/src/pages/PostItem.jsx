import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ItemForm from '../components/ItemForm'
import api from '../api/axios'

export default function PostItem() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (formData) => {
    setLoading(true)
    setError(null)
    try {
      await api.post('/items', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      navigate('/my-posts')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post item. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-cvsu-green">Post an Item</h1>
        <p className="text-gray-500 text-sm mt-1">
          Help reunite lost items with their owners. Fill in the details below.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-5">
            {error}
          </div>
        )}
        <ItemForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  )
}
