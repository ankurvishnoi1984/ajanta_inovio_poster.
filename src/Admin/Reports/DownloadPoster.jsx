import React, { useEffect, useState } from "react";
import axios from "axios";
import FileSaver from "file-saver";
import "./CustomCss.css";
import toast from "react-hot-toast";
import domtoimage from "dom-to-image";
import jsPDF from "jspdf";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { BASEURL } from "../../constant/constant";

function DownloadPoster({ show, handelCloseModal }) {
  const [loading, setLoading] = useState(false);
  const [allDoctors, setAllDoctors] = useState([]);
    const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [filterType, setFilterType] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
const [batchStatus, setBatchStatus] = useState("");

    useEffect(() => {
     GetAllDoctors();
   }, []);
     async function GetAllDoctors() {
    try {
      const response = await fetch(`${BASEURL}/getalldoctor`);
      const data = await response.json();
      setAllDoctors(data);
      setFilteredDoctors(data);
    } catch (error) {
      console.log(error);
    }
  }


  // parse "YYYY-MM-DD" into a local Date (no browser parsing ambiguity)
  const parseDateInputToLocal = (dateStr, endOfDay = false) => {
    if (!dateStr) return null;
    const [y, m, d] = dateStr.split("-").map(Number);
    if (!y || !m || !d) return null;
    if (endOfDay) return new Date(y, m - 1, d, 23, 59, 59, 999);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  };

  const handleFilterChange = () => {
    if (filterType === "All") {
      setFilteredDoctors(allDoctors);
      return;
    }

    // dateWise
    const start = parseDateInputToLocal(startDate, false); // local start of day
    const end = parseDateInputToLocal(endDate, true); // local end of day

    // if neither date is provided while "Date Wise" is selected -> no results (you can change this to show all if desired)
    if (!start && !end) {
      setFilteredDoctors([]);
      return;
    }

    const filtered = allDoctors.filter((doctor) => {
      const created = new Date(doctor.created_at); // created_at is ISO (Z) -> parsed as UTC
      if (start && end) {
        return created >= start && created <= end;
      }
      if (start && !end) {
        return created >= start;
      }
      if (!start && end) {
        return created <= end;
      }
      return true;
    });

    // debug - remove later
    console.log("filterType:", filterType, { start, end });
    console.log(
      "filtered:",
      filtered.map((d) => ({ name: d.name, created_at: d.created_at }))
    );

    setFilteredDoctors(filtered);
  };

  useEffect(() => {
    handleFilterChange();
  }, [filterType, startDate, endDate]);
//    const generatePosterPdf = (doctor) => {
//   return new Promise((resolve) => {
//     const bgImg = new Image();
//     bgImg.src = "/images/poster.jpg";
//     bgImg.crossOrigin = "anonymous";

//     bgImg.onload = () => {
 
//       const scale = 0.5;
//       const canvas = document.createElement("canvas");
//       canvas.width = bgImg.width * scale;
//       canvas.height = bgImg.height * scale;
//       const ctx = canvas.getContext("2d");
//       ctx.scale(scale, scale);
//       ctx.drawImage(bgImg, 0, 0);

//       const profileImg = new Image();
//       profileImg.src = `${BASEURL}/uploads/${doctor.imgurl}`;
//       profileImg.crossOrigin = "anonymous";

//       profileImg.onload = () => {
//         const circleX = 1578;
//         const circleY = 681;
//         const circleRadius = 550;

//         ctx.save();
//         ctx.beginPath();
//         ctx.arc(circleX, circleY, circleRadius, 0, Math.PI * 2, true);
//         ctx.closePath();
//         ctx.clip();

//         const imgSize = circleRadius * 2.1;
//         const offsetX = circleX - imgSize / 2;
//         const offsetY = circleY - imgSize / 2 + 10;

//         ctx.drawImage(profileImg, offsetX, offsetY, imgSize, imgSize);
//         ctx.restore();

  
//         ctx.font = "bold 66px Arial";
//         ctx.fillStyle = "#000000";
//         ctx.textAlign = "center";
//         ctx.fillText(doctor.name, circleX, circleY + circleRadius + 110);

  
//         ctx.font = "60px Arial";
//         ctx.fillText(doctor.city, circleX, circleY + circleRadius + 176);

    
//       canvas.toBlob((blob) => {
//   const reader = new FileReader();
//   reader.onloadend = () => {
//     const imageData = reader.result; 
//     const pdf = new jsPDF("p", "mm", "a3");
//     const pageWidth = pdf.internal.pageSize.getWidth();
//     const pageHeight = pdf.internal.pageSize.getHeight();
//     const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
//     pdf.addImage(imageData, "PNG", 0, 0, canvas.width * ratio, canvas.height * ratio);

//     const pdfBlob = pdf.output("blob");

//  const fileName = `${doctor.name.replace(/\s+/g, "_")}(${doctor.city.replace(/\s+/g, "_")}).pdf`;


//     resolve({ fileName, blob: pdfBlob });
//   };
//   reader.readAsDataURL(blob);
// }, "image/png");
//       };

//       profileImg.onerror = () => resolve(null);
//     };

//     bgImg.onerror = () => resolve(null);
//   });
// };


//    const handleDownloadAllPdfs = async () => {
//     setLoading(true);

//     if (!filteredDoctors.length) {
//       toast.error("No doctors found!");
//       setLoading(false);
//       return;
//     }
//  const startTime = new Date();
//   console.log("PDF generation started at:", startTime.toLocaleString());
//     const toastId = toast.loading("Generating all posters...");
//     const zip = new JSZip();

//     for (const doctor of filteredDoctors) {
//       const { fileName, blob } = await generatePosterPdf(doctor);
//       zip.file(fileName, blob);
//     }

//     const zipBlob = await zip.generateAsync({ type: "blob" });
//     saveAs(zipBlob, "All_Doctor_Posters.zip");
//   const endTime = new Date();
//   console.log("PDF generation ended at:", endTime.toLocaleString());
//   console.log(
//     "Total time taken (seconds):",
//     ((endTime - startTime) / 1000).toFixed(2)
//   );
//     setLoading(false);
//     toast.success("All PDFs downloaded!", { id: toastId });
//   };

const generatePosterPdf = (doctor) => {
  return new Promise((resolve) => {
    const bgImg = new Image();
    bgImg.src = "/images/poster.jpg";
    bgImg.crossOrigin = "anonymous";

    bgImg.onload = () => {
      // Scale down for better performance (adjust if needed)
      const scale = 0.3;
      const canvas = document.createElement("canvas");
      canvas.width = bgImg.width * scale;
      canvas.height = bgImg.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.scale(scale, scale);
      ctx.drawImage(bgImg, 0, 0);

      const profileImg = new Image();
      profileImg.src = `${BASEURL}/uploads/${doctor.imgurl}`;
      profileImg.crossOrigin = "anonymous";

      profileImg.onload = () => {
       const circleX = 2460;
    const circleY = 1010;
        const circleRadius = 600;

        ctx.save();
        ctx.beginPath();
        ctx.arc(circleX, circleY, circleRadius, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();

        const imgSize = circleRadius * 2.1;
        const offsetX = circleX - imgSize / 2;
        const offsetY = circleY - imgSize / 2 + 10;

        ctx.drawImage(profileImg, offsetX, offsetY, imgSize, imgSize);
        ctx.restore();

        // Doctor name
        ctx.font = "bold 90px Arial";
        ctx.fillStyle = "#000000";
        ctx.textAlign = "center";
        ctx.fillText(doctor.name, circleX, circleY + circleRadius + 150);

        // City
        ctx.font = "85px Arial";
        ctx.fillText(doctor.city, circleX, circleY + circleRadius + 250);

        // Convert to Blob and then to PDF
        canvas.toBlob((blob) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const imageData = reader.result;
            // Create A3 PDF (portrait)
            const pdf = new jsPDF("p", "mm", "a3");

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);

            const imgWidth = canvas.width * ratio;
            const imgHeight = canvas.height * ratio;
            const x = (pageWidth - imgWidth) / 2;
            const y = (pageHeight - imgHeight) / 2;

            pdf.addImage(imageData, "PNG", x, y, imgWidth, imgHeight);

            const pdfBlob = pdf.output("blob");
            const fileName = `${doctor.name.replace(/\s+/g, "_")}(${doctor.city.replace(/\s+/g, "_")}).pdf`;

            resolve({ fileName, blob: pdfBlob });
          };
          reader.readAsDataURL(blob);
        }, "image/png");
      };

      profileImg.onerror = () => resolve(null);
    };

    bgImg.onerror = () => resolve(null);
  });
};

const BATCH_SIZE = 100;

// const handleDownloadAllPdfs = async () => {
//   setLoading(true);

//     if (!filteredDoctors.length) {
//       toast.error("No doctors found!");
//       setLoading(false);
//       return;
//     }

//   const toastId = toast.loading("Generating Zip...");

//   try {
//     for (let i = 0; i < filteredDoctors.length; i += BATCH_SIZE) {
//       const batch = filteredDoctors.slice(i, i + BATCH_SIZE);
//       const zip = new JSZip();

//       for (const doctor of batch) {
//         const { fileName, blob } = await generatePosterPdf(doctor);
//         if (blob) zip.file(fileName, blob);
//       }

//       const zipBlob = await zip.generateAsync({ type: "blob" });
//       saveAs(zipBlob, `Doctor_Posters_${i + 1}_to_${i + batch.length}.zip`);
//     }

//     toast.success("All PDFs downloaded in batches!", { id: toastId });
//   } catch (err) {
//     console.error(err);
//     toast.error("Something went wrong while generating PDFs.", { id: toastId });
//   }

//   setLoading(false);
// };
// const handleDownloadAllPdfs = async () => {
//   setLoading(true);
//    setBatchStatus("");

//   if (!filteredDoctors.length) {
//     toast.error("No doctors found!");
//     setLoading(false);
//     return;
//   }

//   const toastId = toast.loading("Generating Zip...");
//     const totalBatches = Math.ceil(filteredDoctors.length / BATCH_SIZE);

//   try {
//     // Loop through batches
//     for (let i = 0; i < filteredDoctors.length; i += BATCH_SIZE) {
//       const currentBatch = Math.floor(i / BATCH_SIZE) + 1;
//       setBatchStatus(`Downloading batch ${currentBatch} of ${totalBatches}...`);

//       const batch = filteredDoctors.slice(i, i + BATCH_SIZE);
//       const zip = new JSZip();

//       for (const doctor of batch) {
//         const { fileName, blob } = await generatePosterPdf(doctor);
//         if (blob) {
//           // Create folder per employee (EmployeeName_Empid)
//           const folderName = `${doctor.EmployeeName.replace(/\s+/g, "_")}_${doctor.fk_emp_id}`;
//           zip.folder(folderName).file(fileName, blob);
//         }
//       }

//       // Create one ZIP per batch
//       const zipBlob = await zip.generateAsync({ type: "blob" });
//       saveAs(zipBlob, `Doctor_Posters_${i + 1}_to_${i + batch.length}.zip`);
//     }

//     setBatchStatus(`✅ All ${totalBatches} batches downloaded successfully.`);
//     toast.success("All PDFs downloaded in batches!", { id: toastId });
//   } catch (err) {
//     console.error(err);
//     setBatchStatus("❌ Something went wrong while generating PDFs.");
//     toast.error("Something went wrong while generating PDFs.", { id: toastId });
//   }

//   setLoading(false);
// };


const handleDownloadAllPdfs = async () => {
  setLoading(true);
  setBatchStatus("");

  if (!filteredDoctors.length) {
    toast.error("No doctors found!");
    setLoading(false);
    return;
  }

  const toastId = toast.loading("Generating Zip...");
  const totalDoctors = filteredDoctors.length;
  const totalBatches = Math.ceil(totalDoctors / BATCH_SIZE);

  try {
    for (let i = 0; i < totalDoctors; i += BATCH_SIZE) {
      const start = i + 1;
      const end = Math.min(i + BATCH_SIZE, totalDoctors);
      
      // ✅ Show progress like "Downloading batch 100 of 500..."
      setBatchStatus(`Downloading posters ${end} of ${totalDoctors}...`);

      const batch = filteredDoctors.slice(i, i + BATCH_SIZE);
      const zip = new JSZip();

      for (const doctor of batch) {
        const { fileName, blob } = await generatePosterPdf(doctor);
        if (blob) {
          const folderName = `${doctor.EmployeeName.replace(/\s+/g, "_")}_${doctor.fk_emp_id}`;
          zip.folder(folderName).file(fileName, blob);
        }
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      saveAs(zipBlob, `Doctor_Posters_${start}_to_${end}.zip`);
    }

   setBatchStatus(`✅ All ${totalDoctors} posters downloaded successfully.`);
    toast.success("All PDFs downloaded in batches!", { id: toastId });
  } catch (err) {
    console.error(err);
    setBatchStatus("❌ Something went wrong while generating PDFs.");
    toast.error("Something went wrong while generating PDFs.", { id: toastId });
  }

  setLoading(false);
};
  if (!show) return null;

  return (
    <div className="custom-modal-backdrop">
      <div className="custom-modal">
        <div className="custom-modal-header">
          <h5>Download Posters</h5>
          <button type="button" className="close-btn"   onClick={() => {
    setBatchStatus("");  // Clear batch status
    handelCloseModal();  // Call the parent close handler
  }}>
            ×
          </button>
        </div>
        <div className="custom-modal-body">
          <form className="g-3">
            {/* Dropdown for camp type */}
            <div className="form-group col-md-12">
              <label htmlFor="campType">Select filter</label>
              <select
                className="form-control selectStyle"
                name="campType"
                id="filter"
               value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="All">All</option>
                <option value="dateWise">Date Wise</option>
              </select>
            </div>
  {/* 📅 Show Date Inputs If Date Wise */}
            {filterType === "dateWise" && (
              <div className="row mt-3">
                <div className="form-group col-md-6">
                  <label>From</label>
                  <input
                    type="date"
                    className="form-control"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="form-group col-md-6">
                  <label>To</label>
                  <input
                    type="date"
                    className="form-control"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
            )}
            <div className="btn-wrapper text-center">
              <button
                type="button"
                className="btn btn-success mx-auto"
               onClick={handleDownloadAllPdfs}
                disabled={loading}
              >
               {loading ? (
      <>
        <span className="spinner" ></span>
        Loading...
      </>
    ) : (
      "Download"
    )}
              </button>
               {batchStatus && (
    <div className="mt-3">
      <small style={{ color: "#703e97", fontWeight: "bold" }}>{batchStatus}</small>
    </div>
  )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
export default DownloadPoster;
