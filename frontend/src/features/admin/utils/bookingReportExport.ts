// frontend/src/features/admin/utils/bookingReportExport.ts
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  WidthType,
} from "docx";

import type { Booking } from "../../../shared/types/booking";
import type { BookingReport } from "../services/admin.service";

type ReportFormat = "PDF" | "WORD" | "EXCEL";

type ReportRow = (string | number)[];

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString();
}

function formatKm(value: number | null | undefined): string {
  return value == null ? "—" : `${value.toLocaleString()} km`;
}

function bookingRows(bookings: Booking[]): ReportRow[] {
  return bookings.map((booking) => [
    booking.user?.name ?? "—",
    booking.vehicle?.registrationNumber ?? "—",
    `${booking.vehicle?.make ?? ""} ${booking.vehicle?.model ?? ""}`.trim() || "—",
    booking.destination,
    booking.purpose,
    booking.status,
    formatDate(booking.startAt),
    formatDate(booking.endAt),
    formatDate(booking.returnedAt),
    booking.startOdometerKm?.toLocaleString() ?? "—",
    booking.endOdometerKm?.toLocaleString() ?? "—",
    formatKm(booking.distanceTravelledKm),
    booking.returnCondition ?? "—",
    booking.returnedBy?.name ?? "—",
  ]);
}

function summaryRows(report: BookingReport): ReportRow[] {
  return [
    ["Total records", report.summary.totalRecords],
    ["Completed trips", report.summary.completedTrips],
    ["Rejected bookings", report.summary.rejectedBookings],
    ["Cancelled bookings", report.summary.cancelledBookings],
    [
      "Total recorded distance",
      formatKm(report.summary.totalDistanceKm),
    ],
  ];
}

function vehicleRows(report: BookingReport): ReportRow[] {
  return report.vehicles.map((item) => [
    item.vehicle.registrationNumber,
    `${item.vehicle.make} ${item.vehicle.model}`,
    item.tripCount,
    formatKm(item.totalDistanceKm),
  ]);
}

function reportFilename(format: ReportFormat): string {
  const date = new Date().toISOString().slice(0, 10);

  const extension = {
    PDF: "pdf",
    WORD: "docx",
    EXCEL: "xlsx",
  }[format];

  return `carbooking-report-${date}.${extension}`;
}

function exportPdf(report: BookingReport): void {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  doc.setFontSize(18);
  doc.text("CarBooking - Vehicle and Booking Report", 14, 16);

  doc.setFontSize(9);
  doc.text(`Generated: ${formatDate(report.generatedAt)}`, 14, 23);

  autoTable(doc, {
    startY: 30,
    head: [["Report Summary", "Value"]],
    body: summaryRows(report),
    theme: "grid",
  });

  const summaryEnd =
    (
      doc as jsPDF & {
        lastAutoTable?: { finalY: number };
      }
    ).lastAutoTable?.finalY ?? 60;

  autoTable(doc, {
    startY: summaryEnd + 8,
    head: [
      ["Registration", "Vehicle", "Completed Trips", "Total Distance"],
    ],
    body: vehicleRows(report),
    theme: "grid",
  });

  doc.addPage("a4", "landscape");

  doc.setFontSize(15);
  doc.text("Employee Trip Records", 14, 16);

  autoTable(doc, {
    startY: 23,
    head: [[
      "Employee",
      "Registration",
      "Vehicle",
      "Destination",
      "Purpose",
      "Status",
      "Start",
      "Planned End",
      "Returned",
      "Start KM",
      "End KM",
      "Trip KM",
      "Condition",
      "Returned By",
    ]],
    body: bookingRows(report.bookings),
    theme: "grid",
    styles: {
      fontSize: 6,
      cellPadding: 1.5,
      overflow: "linebreak",
    },
    headStyles: {
      fontSize: 6,
    },
  });

  doc.save(reportFilename("PDF"));
}

function createWordTable(
  headers: string[],
  rows: ReportRow[],
): Table {
  const allRows: string[][] = [
    headers,
    ...rows.map((row) => row.map(String)),
  ];

  return new Table({
    width: {
      size: 100,
      type: WidthType.PERCENTAGE,
    },
    rows: allRows.map(
      (row) =>
        new TableRow({
          children: row.map(
            (cell) =>
              new TableCell({
                children: [
                  new Paragraph({
                    text: cell,
                  }),
                ],
              }),
          ),
        }),
    ),
  });
}

async function exportWord(report: BookingReport): Promise<void> {
  const summaryTable = createWordTable(
    ["Report Summary", "Value"],
    summaryRows(report),
  );

  const vehicleTable = createWordTable(
    ["Registration", "Vehicle", "Completed Trips", "Total Distance"],
    vehicleRows(report),
  );

  const tripTable = createWordTable(
    [
      "Employee",
      "Registration",
      "Vehicle",
      "Destination",
      "Purpose",
      "Status",
      "Start",
      "Planned End",
      "Returned",
      "Start KM",
      "End KM",
      "Trip KM",
      "Condition",
      "Returned By",
    ],
    bookingRows(report.bookings),
  );

  const docxDocument = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            text: "CarBooking - Vehicle and Booking Report",
            heading: HeadingLevel.TITLE,
          }),

          new Paragraph({
            text: `Generated: ${formatDate(report.generatedAt)}`,
          }),

          new Paragraph({
            text: "Report Summary",
            heading: HeadingLevel.HEADING_1,
          }),

          summaryTable,

          new Paragraph({
            text: "Vehicle Usage Summary",
            heading: HeadingLevel.HEADING_1,
          }),

          vehicleTable,

          new Paragraph({
            text: "Employee Trip Records",
            heading: HeadingLevel.HEADING_1,
          }),

          tripTable,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(docxDocument);
  const url = URL.createObjectURL(blob);
  const link = window.document.createElement("a");

  link.href = url;
  link.download = reportFilename("WORD");

  window.document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

function exportExcel(report: BookingReport): void {
  const workbook = XLSX.utils.book_new();

  const summarySheet = XLSX.utils.aoa_to_sheet([
    ["CarBooking - Report Summary"],
    ["Generated", formatDate(report.generatedAt)],
    [],
    ["Report Summary", "Value"],
    ...summaryRows(report),
  ]);

  const vehicleSheet = XLSX.utils.aoa_to_sheet([
    ["Vehicle Usage Summary"],
    [],
    ["Registration", "Vehicle", "Completed Trips", "Total Distance"],
    ...vehicleRows(report),
  ]);

  const tripSheet = XLSX.utils.aoa_to_sheet([
    ["Employee Trip Records"],
    [],
    [
      "Employee",
      "Registration",
      "Vehicle",
      "Destination",
      "Purpose",
      "Status",
      "Start",
      "Planned End",
      "Returned",
      "Start Odometer KM",
      "End Odometer KM",
      "Distance Travelled KM",
      "Return Condition",
      "Returned By",
    ],
    ...bookingRows(report.bookings),
  ]);

  XLSX.utils.book_append_sheet(
    workbook,
    summarySheet,
    "Report Summary",
  );

  XLSX.utils.book_append_sheet(
    workbook,
    vehicleSheet,
    "Vehicle Usage",
  );

  XLSX.utils.book_append_sheet(
    workbook,
    tripSheet,
    "Employee Trip Records",
  );

  XLSX.writeFile(workbook, reportFilename("EXCEL"));
}

export async function exportBookingReport(
  report: BookingReport,
  format: ReportFormat,
): Promise<void> {
  if (format === "PDF") {
    exportPdf(report);
    return;
  }

  if (format === "WORD") {
    await exportWord(report);
    return;
  }

  exportExcel(report);
}
