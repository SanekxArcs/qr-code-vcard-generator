import Icon from "../Icon";

/** Shows a check mark and `doneTitle` for a moment after the action worked. */
function ActionButton({ icon, title, doneTitle, done, primary, onClick }) {
  return (
    <button
      type="button"
      className={`action ${primary ? "action-primary" : ""} ${
        done ? "border-accent text-accent" : ""
      }`}
      onClick={onClick}
    >
      {/* A new key restarts the animation when the icon changes. */}
      <span key={done ? "done" : "idle"} className={done ? "pop" : undefined}>
        <Icon name={done ? "check" : icon} />
      </span>
      {done ? doneTitle : title}
    </button>
  );
}

export default ActionButton;
