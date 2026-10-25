import { useSound } from "../audio/SoundProvider";

/** Equaliser-style sound switch: still bars when off, moving bars when on. */
export function SoundToggle() {
  const { on, toggle } = useSound();
  return (
    <button
      type="button"
      className="sound-toggle"
      data-on={on}
      aria-pressed={on}
      aria-label={on ? "Turn sound off" : "Turn sound on"}
      onClick={toggle}
    >
      <span className="sound-toggle__bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="sound-toggle__label">{on ? "Sound on" : "Sound off"}</span>
    </button>
  );
}
