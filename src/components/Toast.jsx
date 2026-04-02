export default function Toast({ message, undoCallback, onDismiss }) {
  return (
    <div id="toast" className="toast">
      <span>{message}</span>
      {undoCallback && (
        <button
          className="toast-undo"
          onClick={() => {
            undoCallback();
            onDismiss();
          }}
        >
          Отмена
        </button>
      )}
    </div>
  );
}
