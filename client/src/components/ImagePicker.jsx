import { toDataUrl } from '../lib/imageData.js'

export default function ImagePicker({ label, value, onPick, onClear, onError }) {
  return (
    <div className="text-xs font-bold">
      {label}
      <div className="mt-1 flex items-center gap-3">
        {value && <img src={value} alt={`${label} preview`} className="h-12 max-w-32 rounded border border-line bg-white object-contain p-1" />}
        <label className="btn-ghost">
          {value ? 'Change' : 'Upload'}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files[0]
              e.target.value = ''
              if (!file) return
              try {
                onPick(await toDataUrl(file))
              } catch (err) {
                onError(err.message)
              }
            }}
          />
        </label>
        {value && <button type="button" className="cursor-pointer text-red-600" onClick={onClear}>Remove</button>}
      </div>
    </div>
  )
}
