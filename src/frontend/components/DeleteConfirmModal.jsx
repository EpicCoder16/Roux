import { X, AlertTriangle } from 'lucide-react'

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, itemName, itemType = 'item' }) {
  if (!isOpen) return null

  const isAccountDeletion = itemType === 'account'

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="card-soft p-6 max-w-md w-full mx-4">
        <div className="flex items-start gap-4 mb-6">
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-red-400" />
          </div>
          <div className="flex-1">
            <h3 className="font-heading text-xl font-semibold text-warm-gray-50 mb-2">
              Delete {itemType}?
            </h3>
            {isAccountDeletion ? (
              <div className="space-y-2">
                <p className="text-warm-gray-300">
                  Are you sure you want to delete your account <strong>"{itemName}"</strong>?
                </p>
                <p className="text-warm-gray-400 text-sm">
                  This will permanently delete all your data, including recipes, progress, coins, and streaks. This action cannot be undone.
                </p>
              </div>
            ) : (
              <p className="text-warm-gray-300">
                Are you sure you want to delete <strong>"{itemName}"</strong>? This action cannot be undone.
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-warm-gray-400 hover:text-warm-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 btn-secondary"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
