import { useRef, useState, type FormEvent } from "react";
import {
  Button,
  Drawer,
  FloatingPanel,
  FormGrid,
  Modal,
  ScheduleCalendar,
  Surface,
  TextField,
  TextareaField,
  calendarRange,
  calendarShift,
  type CalendarEvent,
  type CalendarView,
} from "@will-labs/ui-react";
import "./catalog-views.css";

const localDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Sao_Paulo",
});
const displayDate = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" });

function seedAppointments(today: string): CalendarEvent[] {
  const monday = calendarRange(today, "week").start;
  return [
    {
      id: "a",
      title: "Honda Civic · ABC1D23",
      date: monday,
      time: "09:00",
      endTime: "10:00",
      description: "Revisão programada",
      tone: "success",
    },
    {
      id: "b",
      title: "Fiat Argo · DEF4G56",
      date: calendarShift(monday, 2),
      description: "Avaliar ruído na suspensão",
    },
    {
      id: "c",
      title: "Volkswagen Polo · HIJ7K89",
      date: calendarShift(monday, 4),
      time: "14:00",
      endTime: "15:00",
      description: "Troca de óleo",
      tone: "success",
    },
  ];
}

function appointmentTime(event: CalendarEvent) {
  return [
    displayDate.format(new Date(event.date + "T12:00:00Z")),
    event.time
      ? event.time + (event.endTime ? " às " + event.endTime : "")
      : "Horário a combinar",
  ].join(" · ");
}

export function ScheduleExample() {
  const [today] = useState(() => localDate.format(new Date()));
  const [date, setDate] = useState(today);
  const [view, setView] = useState<CalendarView>("week");
  const [selectedDay, selectDay] = useState("");
  const [events, setEvents] = useState(() => seedAppointments(today));
  const [creating, setCreating] = useState(false);
  const [detail, setDetail] = useState<CalendarEvent>();
  const [notice, setNotice] = useState("");
  const nextAppointment = useRef(0);
  const [vehicleError, setVehicleError] = useState("");
  const range = calendarRange(date, view);
  const appointments = events
    .filter((event) =>
      selectedDay
        ? event.date === selectedDay
        : event.date >= range.start && event.date <= range.end,
    )
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.time ?? "").localeCompare(b.time ?? ""),
    );
  const scope = view === "week" ? "Ver toda a semana" : "Ver todo o período";

  function schedule(event: FormEvent<HTMLFormElement>) {
    const values = new FormData(event.currentTarget);
    const title = String(values.get("vehicle") ?? "").trim();
    if (!title) {
      setVehicleError("Informe o veículo.");
      return;
    }
    const appointmentDate = String(values.get("date"));
    const time = String(values.get("time") ?? "");
    const description = String(values.get("notes") ?? "").trim();
    const appointment: CalendarEvent = {
      id: "demo-" + ++nextAppointment.current,
      title,
      date: appointmentDate,
      ...(time && { time }),
      ...(description && { description }),
    };
    setEvents((current) => [...current, appointment]);
    setDate(appointmentDate);
    selectDay(appointmentDate);
    setNotice("Agendamento criado: " + title + ".");
    setCreating(false);
  }

  return (
    <div className="catalog-view">
      <header className="site-page-head site-schedule-head">
        <div>
          <h1>Agenda de eventos</h1>
          <p>
            Simule a entrada de um veículo e acompanhe os agendamentos da
            semana.
          </p>
        </div>
        <Button
          aria-haspopup="dialog"
          onClick={() => {
            setVehicleError("");
            setCreating(true);
          }}
        >
          Agendar veículo
        </Button>
      </header>
      <div className="site-schedule-workspace">
        <Surface title="Calendário de entradas">
          <ScheduleCalendar
            label="Agenda de veículos"
            today={today}
            date={date}
            {...(selectedDay ? { selectedDate: selectedDay } : {})}
            view={view}
            events={events}
            onViewChange={(next) => {
              if (selectedDay) setDate(selectedDay);
              setView(next);
              selectDay("");
            }}
            onDateChange={(next) => {
              setDate(next);
              selectDay("");
            }}
            onDaySelect={selectDay}
            onEventSelect={(id) =>
              setDetail(events.find((event) => event.id === id))
            }
            emptyLabel="Nenhuma entrada"
          />
        </Surface>
        <aside
          className="site-schedule-appointments"
          aria-label="Agendamentos do período"
        >
          <Surface title="Agendamentos">
            {selectedDay && (
              <Button size="small" variant="text" onClick={() => selectDay("")}>
                {scope}
              </Button>
            )}
            <p role="status">
              {appointments.length}{" "}
              {appointments.length === 1 ? "agendamento" : "agendamentos"}
            </p>
            <ul className="site-schedule-list">
              {appointments.map((appointment) => (
                <li key={appointment.id}>
                  <strong>{appointment.title}</strong>
                  <span>{appointmentTime(appointment)}</span>
                  <Button
                    size="small"
                    variant="outline"
                    onClick={() => setDetail(appointment)}
                  >
                    Ver agendamento
                  </Button>
                </li>
              ))}
            </ul>
            {!appointments.length && <p>Nenhum agendamento neste período.</p>}
          </Surface>
        </aside>
      </div>
      <span role="status" className="ui-visually-hidden">
        {notice}
      </span>
      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Agendar veículo"
        description="Agendamento de demonstração disponível nesta página."
        action={{
          label: "Confirmar agendamento",
          cancelLabel: "Cancelar",
          closeOnSuccess: false,
          onSubmit: schedule,
        }}
      >
        {creating && (
          <FormGrid columns="responsive">
            <TextField
              label="Veículo"
              name="vehicle"
              required
              error={vehicleError}
              onChange={() => setVehicleError("")}
            />
            <TextField
              label="Data desejada"
              name="date"
              type="date"
              required
              defaultValue={selectedDay || date}
            />
            <TextField
              label="Horário"
              name="time"
              type="time"
              help="Deixe em branco para combinar depois."
            />
            <TextareaField label="Motivo da visita" name="notes" rows={3} />
          </FormGrid>
        )}
      </Modal>
      <Drawer
        open={Boolean(detail)}
        title="Detalhes do agendamento"
        onClose={() => setDetail(undefined)}
      >
        {detail && (
          <>
            <h3>{detail.title}</h3>
            <p>{appointmentTime(detail)}</p>
            {detail.description && <p>{detail.description}</p>}
          </>
        )}
      </Drawer>
    </div>
  );
}
export function FloatingExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <h1>Painel flutuante</h1>
      <Button
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        Abrir painel flutuante
      </Button>
      {open && (
        <FloatingPanel
          id="guia-painel-flutuante"
          title="Ajuda rápida"
          onClose={() => setOpen(false)}
        >
          <p>
            Arraste o título ou use as setas com o título em foco para mover o
            painel.
          </p>
        </FloatingPanel>
      )}
    </>
  );
}
