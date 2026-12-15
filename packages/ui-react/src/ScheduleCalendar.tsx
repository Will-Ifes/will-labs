import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { Skeleton } from "./feedback";
import { SelectControl } from "./SelectControl";
import { NavigationIcon } from "./NavigationIcon";
import { Button } from "./Button";
import { SegmentedControl } from "./SegmentedControl";
import { Tooltip } from "./overlays";
export type CalendarView = "day" | "week" | "month";
export type CalendarEvent = {
  id: string;
  date: string;
  title: string;
  description?: string;
  time?: string;
  endTime?: string;
  endDate?: string;
  tone?: "info" | "success" | "warning" | "danger";
};
const parse = (value: string) => new Date(value + "T12:00:00Z");
const dayKey = (date: Date) => date.toISOString().slice(0, 10);
export function calendarShift(date: string, days: number) {
  const next = parse(date);
  next.setUTCDate(next.getUTCDate() + days);
  return dayKey(next);
}
export function calendarRange(
  date: string,
  view: CalendarView,
): { start: string; end: string } {
  const d = parse(date);
  if (view === "day") return { start: date, end: date };
  if (view === "week") {
    const start = calendarShift(date, -((d.getUTCDay() + 6) % 7));
    return { start, end: calendarShift(start, 6) };
  }
  const first = dayKey(
    new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1, 12)),
  );
  const last = dayKey(
    new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0, 12)),
  );
  return {
    start: calendarShift(first, -((parse(first).getUTCDay() + 6) % 7)),
    end: calendarShift(last, 6 - ((parse(last).getUTCDay() + 6) % 7)),
  };
}

export type ScheduleCalendarProps = {
  label: string;
  loading?: boolean;
  date: string;
  today: string;
  view: CalendarView;
  selectedDate?: string;
  events: CalendarEvent[];
  onDateChange: (date: string) => void;
  onViewChange: (view: CalendarView) => void;
  onDaySelect: (date: string) => void;
  onEventSelect: (id: string) => void;
  emptyLabel?: string;
};
const fullDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "full",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short",
  day: "2-digit",
  month: "2-digit",
  timeZone: "UTC",
});
const monthNames = Array.from({ length: 12 }, (_, i) => {
  const name = new Date(Date.UTC(2024, i, 1)).toLocaleString("pt-BR", {
    month: "long",
    timeZone: "UTC",
  });
  return name.charAt(0).toUpperCase() + name.slice(1);
});
function changeMonth(date: string, year: number, month: number) {
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return dayKey(
    new Date(
      Date.UTC(year, month - 1, Math.min(Number(date.slice(8)), lastDay), 12),
    ),
  );
}
function shiftPeriod(date: string, view: CalendarView, offset: number) {
  if (view !== "month")
    return calendarShift(date, offset * (view === "week" ? 7 : 1));
  const next = parse(date);
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + offset);
  return dayKey(next);
}
export function calendarMinutes(value?: string) {
  if (!value || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}
export function calendarTimedLayout(events: CalendarEvent[], date: string) {
  const slots = events
    .flatMap((event) => {
      const start = calendarMinutes(event.time);
      if (start === null) return [];
      const endDay = event.endDate ?? event.date;
      if (date < event.date || date > endDay) return [];
      const a = date === event.date ? start : 0,
        b = date === endDay ? (calendarMinutes(event.endTime) ?? start) : 1440;
      if (b < a || (b === 0 && date !== event.date)) return [];
      return [
        { event, start: a, end: Math.max(a + 1, b), column: 0, columns: 1 },
      ];
    })
    .sort(
      (a, b) =>
        a.start - b.start ||
        b.end - a.end ||
        a.event.id.localeCompare(b.event.id),
    );
  let group: typeof slots = [],
    ends: number[] = [],
    until = -1;
  const flush = () => {
    for (const slot of group) slot.columns = Math.max(1, ends.length);
    group = [];
    ends = [];
  };
  for (const slot of slots) {
    if (slot.start >= until) {
      flush();
      until = -1;
    }
    let col = ends.findIndex((end) => end <= slot.start);
    if (col < 0) col = ends.length;
    ends[col] = slot.end;
    slot.column = col;
    group.push(slot);
    until = Math.max(until, slot.end);
  }
  flush();
  return slots;
}
export function ScheduleCalendar({
  label,
  loading = false,
  date,
  today,
  view,
  selectedDate,
  events,
  onDateChange,
  onViewChange,
  onDaySelect,
  onEventSelect,
  emptyLabel = "Nenhum evento",
}: ScheduleCalendarProps) {
  const root = useRef<HTMLDivElement>(null),
    tipAnchor = useRef<HTMLElement | null>(null);
  const [hoverState, setHoverState] = useState<{
      event: CalendarEvent;
      scope: string;
    } | null>(null),
    [focusHour, setFocusHour] = useState(8);
  const scope = `${date}:${view}`;
  const hover = hoverState?.scope === scope ? hoverState.event : null;
  const setHover = (event: CalendarEvent | null) =>
    setHoverState(event ? { event, scope } : null);
  const range = calendarRange(date, view),
    days: string[] = [];
  for (let day = range.start; day <= range.end; day = calendarShift(day, 1))
    days.push(day);
  const focusDay =
    selectedDate && days.includes(selectedDate)
      ? selectedDate
      : days.includes(date)
        ? date
        : range.start;
  const [allHours, setAllHours] = useState(false);
  const timed = days.flatMap((day) => calendarTimedLayout(events, day));
  const startHour = allHours
    ? 0
    : Math.min(
        8,
        focusHour,
        ...timed.map(({ start }) => Math.floor(start / 60)),
      );
  const endHour = allHours
    ? 24
    : Math.max(
        19,
        focusHour + 1,
        ...timed.map(({ end }) => Math.ceil(end / 60)),
      );
  const hours = Array.from(
    { length: endHour - startHour },
    (_, index) => startHour + index,
  );
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const period = view === "month" ? date.slice(0, 7) + "-01" : date;
  const choices = useMemo(() => {
    if (view === "month") return [];
    const first = date.slice(0, 7) + "-01";
    const last = calendarShift(shiftPeriod(first, "month", 1), -1);
    const values = [];
    for (let day = first; day <= last;) {
      if (view === "day") {
        values.push(
          <option key={day} value={day}>
            {day.slice(8)}
          </option>,
        );
        day = calendarShift(day, 1);
      } else {
        const week = calendarRange(day, "week");
        values.push(
          <option key={week.start} value={week.start}>
            {week.start.slice(8) + "–" + week.end.slice(8)}
          </option>,
        );
        day = calendarShift(week.end, 1);
      }
    }
    return values;
  }, [date, view]);
  const navigate = (direction: number) =>
    onDateChange(shiftPeriod(period, view, direction));
  const announce = (event: CalendarEvent) =>
    `${event.title}; ${fullDate.format(parse(event.date))}; ${event.time ? event.time + (event.endTime ? ` até ${event.endTime}` : "") : "Horário a combinar"}${event.description ? `; ${event.description}` : ""}`;
  const eventButton = (event: CalendarEvent, style?: CSSProperties) => (
    <button
      type="button"
      key={event.id}
      className="wl-react-reception-event"
      data-tone={event.tone ?? "info"}
      style={style}
      aria-label={announce(event)}
      onMouseEnter={(e) => {
        tipAnchor.current = e.currentTarget;
        setHover(event);
      }}
      onMouseLeave={() => setHover(null)}
      onFocus={(e) => {
        tipAnchor.current = e.currentTarget;
        setHover(event);
      }}
      onBlur={() => setHover(null)}
      onClick={(e) => {
        e.stopPropagation();
        setHover(null);
        onEventSelect(event.id);
      }}
    >
      <span>
        {event.time && <b>{event.time} </b>}
        {event.title}
      </span>
    </button>
  );
  const dayKeyDown = (event: KeyboardEvent, day: string, hour?: number) => {
    const shift = (
      {
        ArrowRight: 1,
        ArrowLeft: -1,
        ArrowDown: hour === undefined ? 7 : 0,
        ArrowUp: hour === undefined ? -7 : 0,
      } as Record<string, number>
    )[event.key];
    if (shift === undefined) return;
    event.preventDefault();
    const next = calendarShift(day, shift);
    let nextHour = hour;
    if (
      hour !== undefined &&
      (event.key === "ArrowDown" || event.key === "ArrowUp")
    ) {
      nextHour = Math.min(
        23,
        Math.max(0, hour + (event.key === "ArrowDown" ? 1 : -1)),
      );
      setFocusHour(nextHour);
    }
    if (next < range.start || next > range.end) onDateChange(next);
    onDaySelect(next);
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLButtonElement>(
          hour === undefined
            ? `[data-calendar-date="${next}"]`
            : `[data-calendar-slot="${next}-${nextHour}"]`,
        )
        ?.focus(),
    );
  };
  return (
    <section className="wl-react-schedule" aria-label={label}>
      <header className="wl-react-schedule-toolbar">
        <div className="wl-react-schedule-period" data-view={view}>
          <Button
            variant="outline"
            aria-label="Período anterior"
            onClick={() => navigate(-1)}
          >
            <NavigationIcon direction="left" />
          </Button>
          {view !== "month" && (
            <SelectControl
              aria-label={
                view === "day" ? "Selecionar dia" : "Selecionar semana"
              }
              value={view === "day" ? date : range.start}
              onChange={(event) => {
                const value = event.currentTarget.value;
                onDateChange(
                  view === "week" && value.slice(0, 7) !== date.slice(0, 7)
                    ? date.slice(0, 7) + "-01"
                    : value,
                );
              }}
            >
              {choices}
            </SelectControl>
          )}
          <SelectControl
            aria-label="Selecionar mês"
            value={month}
            onChange={(event) =>
              onDateChange(
                changeMonth(period, year, Number(event.currentTarget.value)),
              )
            }
          >
            {monthNames.map((name, i) => (
              <option key={name} value={i + 1}>
                {view === "month" ? name : name.slice(0, 3)}
              </option>
            ))}
          </SelectControl>
          <SelectControl
            aria-label="Selecionar ano"
            value={year}
            onChange={(event) =>
              onDateChange(
                changeMonth(period, Number(event.currentTarget.value), month),
              )
            }
          >
            {Array.from({ length: 21 }, (_, i) => year + i - 10).map(
              (value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ),
            )}
          </SelectControl>
          <Button
            variant="outline"
            aria-label="Próximo período"
            onClick={() => navigate(1)}
          >
            <NavigationIcon direction="right" />
          </Button>
          <span className="ui-visually-hidden" aria-live="polite">
            {view === "week"
              ? shortDate.format(parse(range.start)) +
                " – " +
                shortDate.format(parse(range.end))
              : view === "day"
                ? fullDate.format(parse(date))
                : monthNames[month - 1] + " " + year}
          </span>
        </div>
        <div className="wl-react-schedule-options">
          <Button
            variant="outline"
            onClick={() => {
              onDateChange(today);
              onDaySelect(today);
            }}
          >
            Hoje
          </Button>
          <SegmentedControl
            label="Visualização do calendário"
            value={view}
            onChange={(v) => onViewChange(v as CalendarView)}
            options={[
              { value: "day", label: "Dia" },
              { value: "week", label: "Semana" },
              { value: "month", label: "Mês" },
            ]}
          />
        </div>
      </header>
      {view !== "month" && (
        <div className="wl-react-schedule-hours">
          <Button
            size="small"
            variant="text"
            aria-pressed={allHours}
            onClick={() => {
              if (allHours) setFocusHour(8);
              setAllHours(!allHours);
            }}
          >
            {allHours ? "Mostrar horário principal" : "Mostrar 24 horas"}
          </Button>
        </div>
      )}
      <div
        ref={root}
        className={`wl-react-schedule-grid wl-react-schedule-grid--${view}`}
        role={view === "month" ? "grid" : undefined}
        aria-label={view === "month" ? label : undefined}
        aria-busy={loading}
      >
        {view === "month" ? (
          <>
            <div role="row" className="wl-react-schedule-weekdays">
              {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => (
                <span role="columnheader" key={d}>
                  {d}
                </span>
              ))}
            </div>
            {Array.from({ length: days.length / 7 }, (_, i) =>
              days.slice(i * 7, i * 7 + 7),
            ).map((week, i) => (
              <div role="row" className="wl-react-month-week" key={i}>
                {week.map((day) => {
                  const rows = events
                    .filter((e) => e.date === day)
                    .sort(
                      (a, b) =>
                        (a.time ?? "").localeCompare(b.time ?? "") ||
                        a.title.localeCompare(b.title),
                    );
                  return (
                    <div
                      role="gridcell"
                      className="wl-react-month-day"
                      data-selected={selectedDate === day || undefined}
                      data-outside={
                        day.slice(0, 7) !== date.slice(0, 7) || undefined
                      }
                      key={day}
                    >
                      <button
                        className="wl-react-day-hit"
                        type="button"
                        data-calendar-date={day}
                        tabIndex={day === focusDay ? 0 : -1}
                        aria-label={fullDate.format(parse(day))}
                        aria-current={day === today ? "date" : undefined}
                        aria-pressed={day === selectedDate}
                        onClick={() => onDaySelect(day)}
                        onKeyDown={(e) => dayKeyDown(e, day)}
                      >
                        <span>{Number(day.slice(-2))}</span>
                      </button>
                      <div className="wl-react-month-events">
                        {loading ? (
                          <Skeleton lines={1} />
                        ) : (
                          rows.slice(0, 3).map((event) => eventButton(event))
                        )}
                        {!loading && rows.length > 3 && (
                          <Button
                            variant="text"
                            size="small"
                            onClick={() => onDaySelect(day)}
                          >
                            +{rows.length - 3}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </>
        ) : (
          <div
            className="wl-react-hour-scroll"
            role="grid"
            aria-label={label}
            aria-busy={loading}
            tabIndex={0}
          >
            <div className="wl-react-hour-content">
              <div className="wl-react-hour-heading" role="rowgroup">
                <div role="row" className="wl-react-hour-header">
                  <span role="columnheader">Hora</span>
                  {days.map((day) => (
                    <div role="columnheader" key={day}>
                      <button
                        type="button"
                        data-calendar-date={day}
                        aria-label={fullDate.format(parse(day))}
                        aria-current={day === today ? "date" : undefined}
                        onClick={() => onDaySelect(day)}
                      >
                        {shortDate.format(parse(day))}
                      </button>
                    </div>
                  ))}
                </div>
                <div role="row" className="wl-react-all-day">
                  <span role="rowheader">A combinar</span>
                  {days.map((day) => (
                    <div role="gridcell" key={day}>
                      {events
                        .filter(
                          (e) =>
                            e.date === day && calendarMinutes(e.time) === null,
                        )
                        .map((event) => eventButton(event))}
                    </div>
                  ))}
                </div>
              </div>
              <div role="row" className="wl-react-hour-columns">
                <div role="rowheader" className="wl-react-hour-axis">
                  {hours.map((h) => (
                    <span key={h}>{String(h).padStart(2, "0")}:00</span>
                  ))}
                </div>
                {days.map((day) => (
                  <div
                    role="gridcell"
                    className="wl-react-hour-day"
                    data-selected={selectedDate === day || undefined}
                    key={day}
                  >
                    {hours.map((hour) => (
                      <button
                        key={hour}
                        type="button"
                        className="wl-react-hour-slot"
                        data-calendar-slot={`${day}-${hour}`}
                        aria-label={`${fullDate.format(parse(day))}, ${String(hour).padStart(2, "0")}:00`}
                        tabIndex={
                          day === focusDay && hour === focusHour ? 0 : -1
                        }
                        onClick={() => {
                          setFocusHour(hour);
                          onDaySelect(day);
                        }}
                        onKeyDown={(e) => dayKeyDown(e, day, hour)}
                      />
                    ))}
                    {loading ? (
                      <div className="wl-react-hour-loading">
                        <Skeleton lines={3} />
                      </div>
                    ) : (
                      calendarTimedLayout(events, day).map((slot) =>
                        eventButton(slot.event, {
                          position: "absolute",
                          top: (slot.start / 60 - startHour) * 48,
                          height: Math.max(
                            23,
                            ((slot.end - slot.start) / 60) * 48 - 2,
                          ),
                          left: `calc(${(slot.column / slot.columns) * 100}% + 3px)`,
                          width: `calc(${100 / slot.columns}% - 6px)`,
                        }),
                      )
                    )}
                    {!loading && !events.some((e) => e.date === day) && (
                      <span className="ui-visually-hidden">{emptyLabel}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {view === "week" && (
          <div className="wl-react-week-agenda">
            {days.map((day) => {
              const daily = events
                .filter((event) => event.date === day)
                .sort(
                  (a, b) =>
                    (calendarMinutes(a.time) ?? -1) -
                    (calendarMinutes(b.time) ?? -1),
                );
              return (
                <section
                  key={day}
                  data-empty={(!loading && daily.length === 0) || undefined}
                  aria-label={fullDate.format(parse(day))}
                >
                  <Button
                    size="small"
                    variant="text"
                    aria-current={day === today ? "date" : undefined}
                    onClick={() => onDaySelect(day)}
                  >
                    {shortDate.format(parse(day))}
                  </Button>
                  {loading ? (
                    <Skeleton lines={1} />
                  ) : daily.length ? (
                    daily.map((event) => eventButton(event))
                  ) : (
                    <p>{emptyLabel}</p>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
      <Tooltip
        open={Boolean(hover)}
        anchorRef={tipAnchor}
        label={hover?.title ?? "Agendamento"}
        onClose={() => setHover(null)}
      >
        {hover && (
          <>
            <strong>{hover.title}</strong>
            <span>{fullDate.format(parse(hover.date))}</span>
            <span>
              {hover.time
                ? `${hover.time}${hover.endTime ? ` – ${hover.endTime}` : ""}`
                : "Horário a combinar"}
            </span>
            {hover.description && <span>{hover.description}</span>}
          </>
        )}
      </Tooltip>
    </section>
  );
}
