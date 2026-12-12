import { LoaderCircle, LocateFixed } from "lucide-react";
import styles from "./CurrentLocationButton.module.css";

type CurrentLocationButtonProps = {
  onLocate: () => void;
  locating: boolean;
  disabled?: boolean;
  status: string;
};

export function CurrentLocationButton({ onLocate, locating, disabled, status }: CurrentLocationButtonProps) {
  return (
    <div>
      <button
        type="button"
        onClick={onLocate}
        disabled={locating || disabled}
        aria-busy={locating}
        className={styles.locationButton}
      >
        <span className={styles.locationIcon} aria-hidden="true">
          {locating ? <LoaderCircle size={18} className="motion-safe:animate-spin" /> : <LocateFixed size={18} />}
        </span>
        {locating ? "Detecting your location…" : "Use My Current Location"}
      </button>
      <p role="status" className={styles.locationStatus}>{status}</p>
    </div>
  );
}
