import { useState } from 'react'
import api from '../api/axios'

export default function ClaimForm({ itemId, onSuccess }) {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const trimmedLength = message.trim().length

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (trimmedLength < 20) {
      setError('Please provide at least 20 characters explaining your claim.')
      return
    }

    setLoading(true)
    try {
      await api.post(`/items/${itemId}/claims`, { message: message.trim() })
      setSuccess(true)
      setMessage('')
      if (onSuccess) onSuccess()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit claim. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-center">
        <svg className="w-10 h-10 text-green-500 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-green-700 font-semibold">Claim submitted successfully!</p>
        <p className="text-green-600 text-sm mt-1">An admin will review your claim shortly.</p>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <h3 className="font-semibold text-gray-800 mb-3 text-lg">Submit a Claim</h3>
      <p className="text-sm text-gray-500 mb-4">
        Describe how this item is yours (minimum 20 characters). Be specific — mention identifying details.
      </p>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <textarea
            rows={4}
            maxLength={500}
            value={message}
            onChange={e => { setMessage(e.target.value); setError(null) }}
            placeholder="e.g. This is my phone. It has a cracked screen protector and a sticker of a cat on the back..."
            className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cvsu-green focus:border-transparent resize-none ${error ? 'border-red-400' : 'border-gray-300'}`}
          />
          <div className="flex justify-between items-center gap-2 mt-1">
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <span className={`text-xs ml-auto whitespace-nowrap ${trimmedLength < 20 ? 'text-gray-400' : 'text-green-600'}`}>
              {trimmedLength} / 20 min
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-cvsu-green text-white font-semibold py-2.5 rounded-lg hover:bg-green-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading && (
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
          )}
          {loading ? 'Submitting...' : 'Submit Claim'}
        </button>
      </form>
    </div>
  )
}
