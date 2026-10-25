import { useEffect, useMemo, useState, type FormEvent } from "react";
import { whatsappUrl } from "../cart/order";
import { CONTACT } from "../data/menu";
import { hoursRows, openStatus, slotsFor } from "../data/hours";
import { ArrowIcon, ChatIcon, CheckIcon, MinusIcon, PhoneIcon, PinIcon, PlusIcon } from "./icons";
import { Reveal, RevealLine, slot } from "./Reveal";

const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

function BookingCard() {
  const today = isoDate(new Date());
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);

  const slots = useMemo(() => {
    const all = slotsFor(parseDate(date));
    if (date !== today) return all;
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes() + 30;
    return all.filter((s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3)) >= minutes);
  }, [date, today]);

  useEffect(() => {
    if (!slots.includes(time)) setTime(slots[0] ?? "");
  }, [slots]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const day = parseDate(date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    const text = [`Table request`, ``, `${guests} ${guests === 1 ? "guest" : "guests"}`, `${day} at ${time}`, ``, `Name: ${name}`, `Phone: ${phone}`].join("\n");
    window.open(whatsappUrl(text), "_blank", "noopener");
    setSent(true);
  };

  if (sent) {
    return (
      <div className="booking booking--sent">
        <span className="drawer__sent-icon"><CheckIcon width={28} height={28} /></span>
        <h3>Request ready</h3>
        <p>Send it in WhatsApp and we will confirm your table shortly.</p>
        <button type="button" className="link-btn" onClick={() => setSent(false)}>Book another table</button>
      </div>
    );
  }

  return (
    <form className="booking" onSubmit={submit} aria-labelledby="booking-title">
      <h3 id="booking-title">Book a table</h3>
      <div className="booking__row">
        <label className="field">
          <span>Date</span>
          <input type="date" required min={today} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="field">
          <span>Time</span>
          <select required value={time} onChange={(e) => setTime(e.target.value)} disabled={!slots.length}>
            {slots.length ? slots.map((s) => <option key={s} value={s}>{s}</option>) : <option value="">Closed this day</option>}
          </select>
        </label>
      </div>
      <div className="field">
        <span id="guests-label">Guests</span>
        <div className="stepper stepper--wide" role="group" aria-labelledby="guests-label">
          <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label="One guest less" disabled={guests <= 1}>
            <MinusIcon width={16} height={16} />
          </button>
          <output aria-live="polite">{guests} {guests === 1 ? "guest" : "guests"}</output>
          <button type="button" onClick={() => setGuests((g) => Math.min(12, g + 1))} aria-label="One guest more" disabled={guests >= 12}>
            <PlusIcon width={16} height={16} />
          </button>
        </div>
      </div>
      <div className="booking__row">
        <label className="field">
          <span>Name</span>
          <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          <span>Phone</span>
          <input required type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9+ ()-]{6,}" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
      </div>
      <button type="submit" className="btn btn--accent btn--block" disabled={!slots.length}>
        <span className="btn__icon"><ChatIcon width={18} height={18} /> Request via WhatsApp</span>
      </button>
      <p className="booking__note">For groups over 12, please call us.</p>
    </form>
  );
}

export function Visit() {
  const [status, setStatus] = useState(openStatus);
  useEffect(() => {
    const id = window.setInterval(() => setStatus(openStatus()), 60_000);
    return () => clearInterval(id);
  }, []);
  const todayIdx = new Date().getDay();
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`;

  return (
    <section className="visit" id="visit" aria-labelledby="visit-title">
      <div className="wrap visit__grid">
        <Reveal className="visit__info">
          <p className="eyebrow rv" style={slot(0)}>Come hungry</p>
          <h2 className="title-xl" id="visit-title">
            <RevealLine i={1}>Visit us</RevealLine>
          </h2>
          <p className="status rv" style={slot(2)} data-open={status.open}>
            <span className="status__dot" aria-hidden="true" />
            {status.label}
          </p>
          <ul className="hours rv" style={slot(3)}>
            {hoursRows().map((r) => (
              <li key={r.day} data-today={r.day === todayIdx}>
                <span>{r.name}</span>
                <span>{r.hours}</span>
              </li>
            ))}
          </ul>
          <div className="visit__contacts rv" style={slot(4)}>
            <a href={maps} target="_blank" rel="noopener noreferrer" className="contact-link">
              <PinIcon />
              <span>{CONTACT.address.join(", ")}</span>
              <ArrowIcon className="contact-link__arrow" width={16} height={16} />
            </a>
            <a href={CONTACT.phoneHref} className="contact-link">
              <PhoneIcon />
              <span>{CONTACT.phone}</span>
              <ArrowIcon className="contact-link__arrow" width={16} height={16} />
            </a>
          </div>
        </Reveal>
        <Reveal className="visit__booking">
          <div className="rv" style={slot(2)}>
            <BookingCard />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
