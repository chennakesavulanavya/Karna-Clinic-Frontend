import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "@/layouts/AdminLayout";
import {
  getAllAppointments,
  updateAppointmentStatus,
} from "../../services/dashboardService";

export default function ManageAppointments() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedReports, setSelectedReports] = useState([]);

  async function loadAppointments() {
    try {
      const data = await getAllAppointments();
      setAppointments(data);
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    const fetchAppointments = async () => {
      await loadAppointments();
    };
    fetchAppointments();
  }, []);

  async function changeStatus(id, status) {
    try {
      await updateAppointmentStatus(id, status);
      loadAppointments();
    } catch (error) {
      console.error(error);
    }
  }

  const filteredAppointments = Array.isArray(appointments)
  ? appointments.filter((item) =>
      item.fullName?.toLowerCase().includes(search.toLowerCase())
    )
  : [];

  return (
    <AdminLayout>
      <div className="min-h-screen bg-background text-foreground p-8">
        {/* Header */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="
              flex
              items-center
              gap-2
              px-4
              py-2
              rounded-lg
              bg-blue-600
              text-white
              hover:bg-blue-700
              transition
            "
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <h1 className="text-4xl font-bold">Manage Appointments</h1>
        </div>

        <input
          type="text"
          placeholder="Search Patient"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="
            w-full
            md:w-72
            rounded-lg
            border
            border-border
            bg-background
            text-foreground
            placeholder:text-muted-foreground
            p-3
          "
        />
      </div>

      {/* Table */}

      <div
        className="
          bg-card
          border
          border-border
          shadow-lg
          rounded-xl
          p-6
        "
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted">
                <th className="p-3 text-left">Patient</th>
                <th className="p-3 text-left">Phone</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Time</th>
                <th className="p-3 text-left">Amount</th>
                <th className="p-3 text-left">Payment</th>
                <th className="p-3 text-left">Screenshot</th>
                <th className="p-3 text-left">Reports</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.map((item) => (
                <tr
                  key={item.id}
                  className="
                    border-b
                    hover:bg-muted/50
                    transition
                  "
                >
                  {/* Patient */}

                  <td className="p-3">
                    <div>
                      <p className="font-semibold">{item.fullName}</p>

                      <p className="text-sm text-muted-foreground">
                        {item.email}
                      </p>
                    </div>
                  </td>

                  {/* Phone */}

                  <td className="p-3">{item.phone}</td>

                  {/* Date */}

                  <td className="p-3">{item.appointmentDate}</td>

                  {/* Time */}

                  <td className="p-3">{item.slot}</td>

                  {/* Amount */}

                  <td className="p-3">₹{item.paymentAmount}</td>

                  {/* Payment */}

                  <td className="p-3">
                    <span
                      className={`
                        px-3
                        py-1
                        rounded-full
                        text-sm
                        font-medium
                        ${
                          item.paymentStatus === "SUCCESS"
                            ? "bg-green-100 text-green-700"
                            : item.paymentStatus === "PENDING_VERIFICATION"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-700"
                        }
                      `}
                    >
                      {item.paymentStatus}
                    </span>
                  </td>

                  {/* Screenshot */}

                  <td className="p-3">
                    {item.paymentScreenshot ? (
                      <button
                        onClick={() =>
                          setSelectedImage(
                            `${import.meta.env.VITE_API_BASE_URL}/uploads/payments/${item.paymentScreenshot}`,
                          )
                        }
                        className="
                          px-3
                          py-1
                          rounded-lg
                          bg-blue-600
                          text-white
                          text-sm
                          hover:bg-blue-700
                          transition
                        "
                      >
                        View
                      </button>
                    ) : (
                      <span className="text-muted-foreground">No File</span>
                    )}
                  </td>

                  {/* Reports */}

                  <td className="p-3">
                    {item.medicalReports ? (
                      <button
                        onClick={() =>
                          setSelectedReports(
                            item.medicalReports
                              .split(",")
                              .map(
                                (file) =>
                                  `${import.meta.env.VITE_API_BASE_URL}/uploads/medical-reports/${file.trim()}`,
                              ),
                          )
                        }
                        className="
        px-3
        py-1
        rounded-lg
        bg-purple-600
        text-white
        text-sm
        hover:bg-purple-700
        transition
      "
                      >
                        View Reports(
                        {item.medicalReports.split(",").length})
                      </button>
                    ) : (
                      <span className="text-muted-foreground">No Reports</span>
                    )}
                  </td>

                  {/* Status */}

                  <td className="p-3">
                    <span
                      className={`
                        px-3
                        py-1
                        rounded-full
                        text-sm
                        ${
                          item.status === "BOOKED"
                            ? "bg-blue-100 text-blue-700"
                            : item.status === "COMPLETED"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                        }
                      `}
                    >
                      {item.status}
                    </span>
                  </td>

                  {/* Actions */}

                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => changeStatus(item.id, "COMPLETED")}
                        disabled={item.status === "COMPLETED"}
                        className={`
                          px-4
                          py-2
                          rounded
                          text-white
                          ${
                            item.status === "COMPLETED"
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-green-600 hover:bg-green-700"
                          }
                        `}
                      >
                        Complete
                      </button>

                      <button
                        onClick={() => changeStatus(item.id, "CANCELLED")}
                        disabled={item.status === "CANCELLED"}
                        className={`
                          px-4
                          py-2
                          rounded
                          text-white
                          ${
                            item.status === "CANCELLED"
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-red-600 hover:bg-red-700"
                          }
                        `}
                      >
                        Cancel
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Screenshot Modal */}

      {selectedImage && (
        <div
          className="
            fixed
            inset-0
            bg-black/80
            flex
            items-center
            justify-center
            z-50
          "
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="
              bg-background
              p-4
              rounded-xl
              max-w-4xl
              w-full
              border
            "
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage}
              alt="Payment Screenshot"
              className="
                w-full
                max-h-[80vh]
                object-contain
                rounded-lg
              "
            />

            <div className="mt-4 text-center">
              <button
                onClick={() => setSelectedImage(null)}
                className="
                  bg-red-600
                  text-white
                  px-5
                  py-2
                  rounded-lg
                  hover:bg-red-700
                "
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Multiple Reports Modal */}

      {selectedReports.length > 0 && (
        <div
          className="
      fixed
      inset-0
      bg-black/80
      flex
      items-center
      justify-center
      z-50
    "
          onClick={() => setSelectedReports([])}
        >
          <div
            className="
        bg-background
        p-6
        rounded-xl
        max-w-4xl
        w-full
        border
        max-h-[90vh]
        overflow-auto
      "
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              className="
          text-2xl
          font-bold
          mb-6
        "
            >
              Patient Medical Reports
            </h2>

            <div className="space-y-8">
              {selectedReports.map((reportUrl, index) => (
                <div
                  key={index}
                  className="
                border
                rounded-lg
                p-4
              "
                >
                  <h3
                    className="
                  font-semibold
                  mb-3
                "
                  >
                    Report {index + 1}
                  </h3>

                  {reportUrl.toLowerCase().endsWith(".pdf") ? (
                    <iframe
                      src={reportUrl}
                      title={`Report-${index}`}
                      className="
                    w-full
                    h-[600px]
                    rounded-lg
                  "
                    />
                  ) : (
                    <img
                      src={reportUrl}
                      alt={`Report-${index}`}
                      className="
                    w-full
                    max-h-[600px]
                    object-contain
                    rounded-lg
                  "
                    />
                  )}

                  <a
                    href={reportUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="
                  inline-block
                  mt-3
                  text-blue-600
                  underline
                "
                  >
                    Open in New Tab
                  </a>
                </div>
              ))}
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => setSelectedReports([])}
                className="
            bg-red-600
            text-white
            px-6
            py-2
            rounded-lg
            hover:bg-red-700
          "
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </AdminLayout>
  );
}
