import { useState, useRef } from 'react'

const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Books', 'IDs & Cards', 'Others']
const STATUSES = ['lost', 'found']
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const MAX_FILE_BYTES = 5 * 1024 * 1024

export default function ItemForm({ onSubmit, initialData = {}, loading, submitLabel = 'Submit Item' }) {
  const defaultDate = initialData.dateReported
    ? new Date(initialData.dateReported).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0]

  const [form, setForm] = useState({
    title: initialData.title || '',
    description: initialData.description || '',
    category: initialData.category || 'Electronics',
    location: initialData.location || '',
    status: initialData.status === 'found' ? 'found' : 'lost',
    dateReported: defaultDate,
  })
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState(
    initialData.imageUrl ? `/uploads/${initialData.imageUrl}` : null
  )
  const [errors, setErrors] = useState({})
  const fileRef = useRef()

  const handleChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: null }))
  }

  const handleFile = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors(err => ({ ...err, photo: 'Only JPG, PNG, GIF, or WebP images are allowed.' }))
      if (fileRef.current) fileRef.current.value = ''
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrors(err => ({ ...err, photo: 'Image must be smaller than 5 MB.' }))
      if (fileRef.current) fileRef.current.value = ''
      return
    }

    setErrors(err => ({ ...err, photo: null }))
    setPhoto(file)
    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const validate = () => {
    const errs = {}
    const title = form.title.trim()
    const description = form.description.trim()
    const location = form.location.trim()

    if (!title) errs.title = 'Title is required.'
    else if (title.length < 3) errs.title = 'Title must be at least 3 characters.'

    if (!description) errs.description = 'Description is required.'
    else if (description.length < 10) errs.description = 'Description must be at least 10 characters.'

    if (!location) errs.location = 'Location is required.'
    else if (location.length < 2) errs.location = 'Location must be at least 2 characters.'

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const formData = new FormData()
    formData.append('title', form.title.trim())
    formData.append('description', form.description.trim())
    formData.append('category', form.category)
    formData.append('location', form.location.trim())
    formData.append('status', form.status)
    if (form.dateReported) formData.append('dateReported', form.dateReported)
    if (photo) formData.append('image', photo)
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          maxLength={120}
          value={form.title}
          onChange={e => handleChange('title', e.target.value)}
          placeholder="e.g. Black Samsung Galaxy A32"
          className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cvsu-green focus:border-transparent ${errors.title ? 'border-red-400' : 'border-gray-300'}`}
        />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          rows={4}
          maxLength={1000}
          value={form.description}
          onChange={e => handleChange('description', e.target.value)}
          placeholder="Describe the item in detail (color, brand, distinguishing marks)..."
          className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cvsu-green focus:border-transparent resize-none ${errors.description ? 'border-red-400' : 'border-gray-300'}`}
        />
        {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
      </div>

      {/* Category & Status row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            value={form.category}
            onChange={e => handleChange('category', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cvsu-green focus:border-transparent bg-white"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            value={form.status}
            onChange={e => handleChange('status', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cvsu-green focus:border-transparent bg-white"
          >
            {STATUSES.map(s => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Location & Date Reported row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            maxLength={120}
            value={form.location}
            onChange={e => handleChange('location', e.target.value)}
            placeholder="e.g. CVSU Main Library, 2nd Floor"
            className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cvsu-green focus:border-transparent ${errors.location ? 'border-red-400' : 'border-gray-300'}`}
          />
          {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date Lost / Found</label>
          <input
            type="date"
            value={form.dateReported}
            max={new Date().toISOString().split('T')[0]}
            onChange={e => handleChange('dateReported', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cvsu-green focus:border-transparent bg-white"
          />
        </div>
      </div>

      {/* Photo */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Photo (optional, max 5 MB)</label>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current.click()}
          className="flex items-center gap-2 border-2 border-dashed border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-500 hover:border-cvsu-green hover:text-cvsu-green transition-colors w-full justify-center"
        >
          <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="truncate">{photo ? photo.name : preview ? 'Change uploaded photo' : 'Click to upload photo'}</span>
        </button>
        {errors.photo && <p className="text-red-500 text-xs mt-1">{errors.photo}</p>}

        {preview && (
          <div className="mt-3 relative inline-block">
            <img src={preview} alt="Preview" className="h-40 w-auto rounded-lg border border-gray-200 object-cover" />
            {photo && (
              <button
                type="button"
                onClick={() => {
                  setPhoto(null)
                  setPreview(initialData.imageUrl ? `/uploads/${initialData.imageUrl}` : null)
                  if (fileRef.current) fileRef.current.value = ''
                }}
                aria-label="Remove selected photo"
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
              >
                ✕
              </button>
            )}
          </div>
        )}
      </div>

      {/* Submit */}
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
        {loading ? 'Submitting...' : submitLabel}
      </button>
    </form>
  )
}
