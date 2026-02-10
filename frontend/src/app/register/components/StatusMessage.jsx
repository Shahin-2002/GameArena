const StatusMessage = ({ errorMessage, statusMessage }) => (
  <>
    {errorMessage && (
      <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
        {errorMessage}
      </div>
    )}

    {statusMessage && (
      <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-200">
        {statusMessage}
      </div>
    )}
  </>
);

export default StatusMessage;
