import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, afterEach, expect, it, vi } from "vitest";
import {
  calendarTimedLayout,
  calendarRange,
  calendarShift,
  ScheduleCalendar,
} from "../src/ScheduleCalendar";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
describe("ScheduleCalendar", () => {
  it("should keep civil dates across leap years, Sundays and month boundaries", () => {
    expect(calendarShift("2028-02-28", 1)).toBe("2028-02-29");
    expect(calendarShift("2026-12-31", 1)).toBe("2027-01-01");
    expect(calendarRange("2026-12-06", "week")).toEqual({
      start: "2026-11-30",
      end: "2026-12-06",
    });
    expect(calendarRange("2026-12-06", "day")).toEqual({
      start: "2026-12-06",
      end: "2026-12-06",
    });
    expect(calendarRange("2026-12-06", "month")).toEqual({
      start: "2026-11-30",
      end: "2027-01-03",
    });
  });
  it("should switch views, navigate, select an event independently and expose day names", () => {
    const onDaySelect = vi.fn(),
      onEventSelect = vi.fn(),
      onDateChange = vi.fn(),
      onViewChange = vi.fn();
    render(
      <ScheduleCalendar
        label="Agenda"
        date="2026-12-06"
        today="2026-12-06"
        view="month"
        events={[
          {
            id: "a",
            date: "2026-12-09",
            title: "Veículo azul",
            description: "Horário a combinar",
          },
        ]}
        {...{ onDaySelect, onEventSelect, onDateChange, onViewChange }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Veículo azul/ }));
    expect(onEventSelect).toHaveBeenCalledWith("a");
    expect(onDaySelect).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Semana" }));
    expect(onViewChange).toHaveBeenCalledWith("week");
    fireEvent.click(screen.getByRole("button", { name: "Próximo período" }));
    expect(onDateChange).toHaveBeenCalledWith("2027-01-01");
    fireEvent.click(
      screen.getByRole("button", {
        name: /^quarta-feira, 9 de dezembro de 2026$/,
      }),
    );
    expect(onDaySelect).toHaveBeenCalledWith("2026-12-09");
  });

  it("should keep navigation available with skeletons while loading a different period", () => {
    const onDateChange = vi.fn();
    render(
      <ScheduleCalendar
        label="Agenda"
        date="2026-12-06"
        today="2026-12-06"
        view="week"
        events={[]}
        loading
        onDateChange={onDateChange}
        onViewChange={() => {}}
        onDaySelect={() => {}}
        onEventSelect={() => {}}
      />,
    );
    expect(screen.getByRole("grid").getAttribute("aria-busy")).toBe("true");
    expect(
      document.querySelectorAll(".wl-react-hour-scroll .wl-react-skeleton"),
    ).toHaveLength(7);
    fireEvent.click(screen.getByRole("button", { name: "Próximo período" }));
    expect(onDateChange).toHaveBeenCalledWith("2026-12-13");
  });

  it("should place receptions by their actual minutes and separates overlapping blocks", () => {
    const slots = calendarTimedLayout(
      [
        {
          id: "a",
          date: "2026-12-09",
          time: "09:00",
          endTime: "10:30",
          title: "A",
        },
        {
          id: "b",
          date: "2026-12-09",
          time: "10:00",
          endTime: "11:00",
          title: "B",
        },
        {
          id: "c",
          date: "2026-12-09",
          time: "11:00",
          endTime: "12:00",
          title: "C",
        },
      ],
      "2026-12-09",
    );
    expect(slots[0]).toMatchObject({
      start: 540,
      end: 630,
      column: 0,
      columns: 2,
    });
    expect(slots[1]).toMatchObject({
      start: 600,
      end: 660,
      column: 1,
      columns: 2,
    });
    expect(slots[2]).toMatchObject({
      start: 660,
      end: 720,
      column: 0,
      columns: 1,
    });
    expect(
      calendarTimedLayout(
        [{ id: "d", date: "2026-12-09", title: "A combinar" }],
        "2026-12-09",
      ),
    ).toHaveLength(0);
  });
  it("should select the entire blank day surface and renders an hourly day view", () => {
    const select = vi.fn();
    const props = {
      label: "Agenda",
      date: "2026-12-09",
      today: "2026-12-09",
      events: [],
      onDateChange: vi.fn(),
      onViewChange: vi.fn(),
      onDaySelect: select,
      onEventSelect: vi.fn(),
    };
    const { rerender } = render(<ScheduleCalendar {...props} view="month" />);
    const day = screen.getByRole("button", {
      name: /^quarta-feira, 9 de dezembro de 2026$/,
    });
    expect(day.className).toContain("day-hit");
    fireEvent.click(day);
    expect(select).toHaveBeenCalledWith("2026-12-09");
    rerender(<ScheduleCalendar {...props} view="day" />);
    expect(document.querySelectorAll(".wl-react-hour-slot")).toHaveLength(11);
    fireEvent.click(screen.getByRole("button", { name: "Mostrar 24 horas" }));
    expect(document.querySelectorAll(".wl-react-hour-slot")).toHaveLength(24);
    fireEvent.click(
      screen.getByRole("button", {
        name: /quarta-feira, 9 de dezembro de 2026, 09:00/,
      }),
    );
    expect(select).toHaveBeenCalledWith("2026-12-09");
  });

  it.each([
    ["day", "2027-01-01"],
    ["week", "2027-01-07"],
    ["month", "2027-01-01"],
  ] as const)("selects the next %s across the year boundary", (view, next) => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    const change = vi.fn();
    render(
      <ScheduleCalendar
        label="Agenda"
        date="2026-12-31"
        today="2026-12-31"
        view={view}
        events={[]}
        onDateChange={change}
        onDaySelect={vi.fn()}
        onEventSelect={vi.fn()}
        onViewChange={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Selecionar ano/ }));
    const options = screen.getAllByRole("option");
    const index = options.findIndex(
      (item) => item.getAttribute("aria-selected") === "true",
    );
    expect(index).toBeGreaterThan(0);
    fireEvent.click(options[index + 1]!);
    expect(change).toHaveBeenCalledWith(
      view === "month" ? "2027-12-01" : "2027-12-31",
    );
    fireEvent.click(screen.getByRole("button", { name: /Selecionar mês/ }));
    fireEvent.click(screen.getAllByRole("option")[1]!);
    expect(change).toHaveBeenLastCalledWith(
      view === "month" ? "2026-02-01" : "2026-02-28",
    );
    fireEvent.click(screen.getByRole("button", { name: "Próximo período" }));
    expect(change).toHaveBeenLastCalledWith(next);
  });
});
