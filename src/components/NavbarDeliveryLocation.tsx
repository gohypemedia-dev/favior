"use client";

import { useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { Check, LocateFixed, MapPin, Plus, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getLoginHref } from "@/lib/auth-redirect";
import { getDeliveryLocation } from "@/lib/delivery-location";
import {
  getDeliveryPreferenceSnapshot, readDeliveryPreference, saveDeliveryPreference, subscribeToDeliveryPreference,
  type DeliveryPreference,
} from "@/lib/delivery-preference";
import { indianPinCodePattern, isIndianPinCode } from "@/lib/pin-code";
import { listDeliveryAddresses } from "@/lib/server/actions/address.actions";
import styles from "./NavbarDeliveryLocation.module.css";

const getServerSnapshot = () => "";
const addressesHref = "/profile/addresses";
type AddressList = Awaited<ReturnType<typeof listDeliveryAddresses>>;

export default function NavbarDeliveryLocation() {
  const snapshot = useSyncExternalStore(subscribeToDeliveryPreference, getDeliveryPreferenceSnapshot, getServerSnapshot);
  const saved = readDeliveryPreference(snapshot);
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);
  const [addresses, setAddresses] = useState<AddressList>();
  const [addressError, setAddressError] = useState(false);
  const request = useRef(0);
  const addressRequest = useRef(0);
  const inputId = useId();

  const handleOpenChange = (nextOpen: boolean) => {
    request.current += 1;
    const id = ++addressRequest.current;
    setPending(false);
    setFeedback("");
    setPin(saved?.pin ?? "");
    setOpen(nextOpen);
    setAddresses(undefined);
    setAddressError(false);
    if (!nextOpen) return;

    void listDeliveryAddresses().then((result) => {
      if (id === addressRequest.current) setAddresses(result?.filter(({ zip }) => isIndianPinCode(zip.trim())) ?? null);
    }).catch(() => {
      if (id === addressRequest.current) setAddressError(true);
    });
  };

  const applyLocation = (location: DeliveryPreference) => {
    saveDeliveryPreference(location);
    handleOpenChange(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || !isIndianPinCode(pin)) return;
    const id = ++request.current;
    setPending(true);
    setFeedback("Looking up your PIN code…");
    try {
      const response = await fetch(`/api/pin-code?pin=${pin}`, { signal: AbortSignal.timeout(6500) });
      if (id !== request.current) return;
      if (response.status === 404) {
        setFeedback("PIN code not found. Check the digits and try again.");
        return;
      }
      if (!response.ok) throw new Error("PIN code lookup failed");
      const { city, state } = await response.json();
      if (id === request.current) applyLocation({ pin, city, state });
    } catch {
      if (id === request.current) setFeedback("PIN code lookup is temporarily unavailable. Try again shortly.");
    } finally {
      if (id === request.current) setPending(false);
    }
  };

  const handleLocate = () => {
    if (!navigator.geolocation) {
      setFeedback("Location is unavailable in this browser. Enter your PIN code instead.");
      return;
    }
    const id = ++request.current;
    setPending(true);
    setFeedback("Finding your delivery location…");
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      if (id !== request.current) return;
      try {
        const { city, state, zipCode } = await getDeliveryLocation(coords);
        if (!isIndianPinCode(zipCode)) throw new Error("No PIN code found");
        if (id === request.current) applyLocation({ pin: zipCode, city, state });
      } catch {
        if (id === request.current) setFeedback("We couldn't find your PIN code. Enter it manually.");
      } finally {
        if (id === request.current) setPending(false);
      }
    }, ({ code }) => {
      if (id !== request.current) return;
      setFeedback(code === 1 ? "Location permission was denied. Enter your PIN code instead." : "We couldn't detect your location. Enter your PIN code instead.");
      setPending(false);
    }, { timeout: 10000 });
  };

  const locationLabel = saved ? [saved.city, saved.pin].filter(Boolean).join(" ") : "Set location";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        aria-label={`Delivery location, ${locationLabel}`}
        title={`Delivery location, ${locationLabel}`}
        className="nav-delivery-trigger flex h-11 min-w-0 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-2 text-left text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 lg:h-12 xl:h-13 xl:gap-2.5 xl:px-3"
      >
        <MapPin strokeWidth={1.7} aria-hidden="true" className="size-5 shrink-0 xl:size-6" />
        <span className="block min-w-0 lg:w-25 xl:w-33">
          <span className="block text-[11px] leading-tight text-zinc-600 lg:text-xs xl:text-[13px]">Deliver to</span>
          <span className="flex gap-1 text-xs leading-tight font-semibold lg:text-sm xl:text-base">
            {saved ? (
              <>
                {saved.city && <span className="truncate">{saved.city}</span>}
                <span className="shrink-0">{saved.pin}</span>
              </>
            ) : "Set location"}
          </span>
        </span>
      </DialogTrigger>
      <DialogContent className={styles.popup} overlayClassName={styles.backdrop} showCloseButton={false} data-lenis-prevent>
        <div className={styles.header}>
          <DialogTitle className={styles.title}>Choose your delivery location</DialogTitle>
          <DialogClose className={styles.close} aria-label="Close delivery location"><X size={19} /></DialogClose>
        </div>
        <div className={styles.body}>
          <DialogDescription className={styles.description}>Select a saved address or enter a PIN code for delivery.</DialogDescription>
          {addressError && <p role="status" className={styles.description}>Saved addresses couldn&apos;t be loaded.</p>}
          {!addressError && addresses === undefined && <p role="status" className={styles.description}>Loading saved addresses…</p>}
          {addresses && addresses.length > 0 && (
            <ul className={styles.addresses} aria-label="Saved addresses">
              {addresses.map((address) => {
                const selected = saved?.addressId === address.id || (!saved && address.isDefault);
                return (
                  <li key={address.id}>
                    <button
                      type="button"
                      className={styles.address}
                      aria-pressed={selected}
                      onClick={() => applyLocation({ addressId: address.id, pin: address.zip.trim(), city: address.city, state: address.state })}
                    >
                      <span>
                        <strong>{address.firstName} {address.lastName}</strong>
                        <span className={styles.addressLine}>{[address.address1, address.address2, address.city, `${address.state} ${address.zip}`].filter(Boolean).join(", ")}</span>
                        {address.isDefault && <span className={styles.defaultAddress}>Default address</span>}
                      </span>
                      {selected && <Check size={17} className="shrink-0" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className={styles.actions}>
            <Link href={addresses === null ? getLoginHref(addressesHref) : addressesHref} onClick={() => handleOpenChange(false)}>
              <Plus size={16} aria-hidden="true" /> Add an address
            </Link>
            <button type="button" onClick={handleLocate} disabled={pending}>
              <LocateFixed size={16} aria-hidden="true" /> Use my current location
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <label htmlFor={inputId} className={styles.divider}>Or enter an Indian PIN code</label>
            <div className={styles.pinForm}>
              <input
                id={inputId}
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                pattern={indianPinCodePattern}
                required
                value={pin}
                disabled={pending}
                onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit PIN code"
                className={styles.pinInput}
              />
              <button type="submit" disabled={pending || !isIndianPinCode(pin)} className={styles.apply}>Apply</button>
            </div>
          </form>
          <p role="status" className={styles.feedback}>{feedback}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
