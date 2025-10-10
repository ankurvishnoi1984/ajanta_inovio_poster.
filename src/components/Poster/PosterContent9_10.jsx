import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BASEURL } from "../../constant/constant";
import domtoimage from "dom-to-image";
import jsPDF from "jspdf";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import "./PosterContent.css";
import axios from "axios";
import toast from "react-hot-toast";

const PosterContent = () => {
  const [language, setLanguage] = useState("english");
  const [singleDocData, setSingleDocData] = useState({});
  const [allDoctors, setAllDoctors] = useState([]);
  let { id } = useParams();

  useEffect(() => {
    GetDoctorById();
    GetAllDoctors();
  }, []);

  async function GetDoctorById() {
    try {
      let response = await fetch(`${BASEURL}/getdoctor/${id}`);
      let data = await response.json();
      setSingleDocData(data[0]);
    } catch (error) {
      console.log(error);
    }
  }

  async function GetAllDoctors() {
    try {
      const response = await fetch(`${BASEURL}/getalldoctor`);
      const data = await response.json();
      setAllDoctors(data);
    } catch (error) {
      console.log(error);
    }
  }

  // ✅ Common poster generation logic
  // const generatePosterPdf = async (doctor) => {
  //   return new Promise(async (resolve) => {
  //     const poster = document.getElementById("pdiv");
  //     const posterClone = poster.cloneNode(true);

  //     const profileImageClone = posterClone.querySelector(".profile-poster1");
  //     const profilenameClone = posterClone.querySelector(".namediv1");
  //     const profileHospitalClone = posterClone.querySelector(".hospitaldiv1");

  //     // Replace details dynamically
  //     profileImageClone.src = `${BASEURL}/uploads/${doctor.imgurl}`;
  //     profilenameClone.textContent = doctor.name;
  //     profileHospitalClone.textContent = doctor.city;

  //     const profileImage = new Image();
  //     profileImage.src = `${BASEURL}/uploads/${doctor.imgurl}`;
  //     profileImage.crossOrigin = "anonymous";

  //     profileImage.onload = async () => {
  //       const bgImg = new Image();
  //       bgImg.src = "/images/poster.jpg";
  //       bgImg.onload = async () => {
  //         const canvas = document.createElement("canvas");
  //         canvas.width = bgImg.width;
  //         canvas.height = bgImg.height;
  //         const ctx = canvas.getContext("2d");
  //         ctx.drawImage(bgImg, 0, 0);

  //         const dataUrl = await domtoimage.toPng(posterClone, {
  //           width: 2002,
  //           height: 3002,
  //         });

  //         const img = new Image();
  //         img.src = dataUrl;
  //         img.crossOrigin = "anonymous";
  //         img.onload = () => {
  //           ctx.drawImage(img, 0, 0);
  //           const imageWithBackground = canvas.toDataURL("image/png");

  //           const pdf = new jsPDF("p", "mm", "a4");
  //           const pageWidth = pdf.internal.pageSize.getWidth();
  //           const pageHeight = pdf.internal.pageSize.getHeight();

  //           const imgWidth = 2002;
  //           const imgHeight = 3002;
  //           const ratio = Math.min(pageWidth / imgWidth, pageHeight / imgHeight);
  //           const displayWidth = imgWidth * ratio;
  //           const displayHeight = imgHeight * ratio;

  //           const x = (pageWidth - displayWidth) / 2;
  //           const y = (pageHeight - displayHeight) / 2;

  //           pdf.addImage(imageWithBackground, "PNG", x, y, displayWidth, displayHeight);

  //           const pdfBlob = pdf.output("blob");
  //           const fileName = `${doctor.name.replace(/\s+/g, "_")}.pdf`;

  //           resolve({ fileName, blob: pdfBlob });
  //         };
  //       };
  //     };
  //   });
  // };
const generatePosterPdf = (doctor) => {
  return new Promise((resolve) => {
    const bgImg = new Image();
    bgImg.src = "/images/poster.jpg"; // use your uploaded poster background
    bgImg.crossOrigin = "anonymous";

    bgImg.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = bgImg.width;
      canvas.height = bgImg.height;
      const ctx = canvas.getContext("2d");

      // Draw background
      ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

      const profileImg = new Image();
      profileImg.src = `${BASEURL}/uploads/${doctor.imgurl}`;
      profileImg.crossOrigin = "anonymous";

      profileImg.onload = () => {
        /** 🩺 Step 1: Draw doctor image inside circular area **/
        const circleX = 1478;  // center of blue circle
        const circleY = 581;   // vertical center
        const circleRadius = 350; // make image a bit bigger

        // Create circular clipping mask
        ctx.save();
        ctx.beginPath();
        ctx.arc(circleX, circleY, circleRadius, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();

      const imgSize = circleRadius * 2.1; // just enough to cover circle neatly
const offsetX = circleX - imgSize / 2;
const offsetY = circleY - imgSize / 2 + 10; // small +Y shift for perfect centering

ctx.drawImage(profileImg, offsetX, offsetY, imgSize, imgSize);
ctx.restore();

        /** 🧾 Step 2: Draw doctor name **/
        ctx.font = "bold 68px Arial";
        ctx.fillStyle = "#000000";
        ctx.textAlign = "center";
        ctx.fillText(doctor.name, circleX, circleY + circleRadius + 100);

        /** 🏙 Step 3: Draw city **/
        ctx.font = "60px Arial";
        ctx.fillStyle = "#000";
        ctx.textAlign = "center";
        ctx.fillText(doctor.city, circleX, circleY + circleRadius + 175);

        /** 📄 Step 4: Convert to PDF **/
        const imageWithBackground = canvas.toDataURL("image/png");

        const pdf = new jsPDF("p", "mm", "a4");
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const ratio = Math.min(
          pageWidth / canvas.width,
          pageHeight / canvas.height
        );
        const displayWidth = canvas.width * ratio;
        const displayHeight = canvas.height * ratio;
        const x = (pageWidth - displayWidth) / 2;
        const y = (pageHeight - displayHeight) / 2;

        pdf.addImage(imageWithBackground, "PNG", x, y, displayWidth, displayHeight);

        const pdfBlob = pdf.output("blob");
        const fileName = `${doctor.name.replace(/\s+/g, "_")}.pdf`;
        resolve({ fileName, blob: pdfBlob });
      };

      profileImg.onerror = () => resolve(null);
    };

    bgImg.onerror = () => resolve(null);
  });
};



  // ✅ Download all doctor PDFs in ZIP
  const handleDownloadAllPdfs = async () => {
    if (!allDoctors.length) {
      toast.error("No doctors found!");
      return;
    }

    const toastId = toast.loading("Generating all posters...");
    const zip = new JSZip();

    for (const doctor of allDoctors) {
      const { fileName, blob } = await generatePosterPdf(doctor);
      zip.file(fileName, blob);
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    saveAs(zipBlob, "All_Doctor_Posters.zip");
    toast.success("All PDFs downloaded!", { id: toastId });
  };

  const profileImageUrl = singleDocData.imgurl || "";

  return (
    <div>
      <div
        className="content-header"
        style={{ backgroundColor: "#169d9d", color: "#fff", height: "50px" }}
      >
        <p className="text-center" style={{ fontSize: "25px" }}>
          <Link to="/dashboard" className="text-left">
            <button type="button" className="btn btn-primary float-left">
              <i className="fas fa-arrow-left"></i>
            </button>
          </Link>
        </p>
      </div>

      <section className="content mt-2">
        <div className="container-fluid">
          <div className="d-flex justify-content-end mb-3">
            <button
              className="btn btn-success"
              onClick={handleDownloadAllPdfs}
            >
              <i className="fas fa-file-archive"></i> Download All PDFs (ZIP)
            </button>
          </div>

          <div className="row">
            <div className="card bg-light ml-3">
              <div
                className="card-body pt-0 poster-image1"
                id="pdiv"
                style={{
                  backgroundImage: `url(/images/poster.jpg)`,
                }}
              >
                <div className="row">
                  <div className="text-center">
                    <div className="profile-image1">
                      <img
                        src={`${BASEURL}/uploads/${profileImageUrl}`}
                        alt="Doctor Image"
                        className="profile-poster1"
                      />
                    </div>
                    <div className="namediv1 samestyle">
                      {singleDocData.name}
                    </div>
                    <div className="hospitaldiv1 samesytle">
                      {singleDocData.city}
                    </div>
                  </div>
                </div>
              </div>

              <div className="card-footer d-flex justify-content-between">
                <div
                  onClick={() => {
                    // handleSave();
                  }}
                  className="btn btn-sm btn-danger"
                >
                  <i className="fas fa-download"></i> Download Image
                </div>
                <div
                  onClick={() => {
                    // handleSave("pdf");
                  }}
                  className="btn btn-sm btn-danger"
                >
                  <i className="fas fa-download"></i> Download Pdf
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PosterContent;
