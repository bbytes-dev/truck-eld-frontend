import { Download } from "lucide-react";
import { tripPdfUrl } from "../api/client";

export default function DownloadPDFButton({ tripId }) {
  return (
    <a
      href={tripPdfUrl(tripId)}
      target="_blank"
      rel="noreferrer"
      className="btn-primary"
      download
    >
      <Download className="h-4 w-4" />
      Download PDF
    </a>
  );
}
