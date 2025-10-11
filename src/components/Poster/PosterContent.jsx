import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BASEURL } from "../../constant/constant";
import domtoimage from "dom-to-image";
import jsPDF from "jspdf";
import "./PosterContent.css";
import axios from "axios";
import toast from "react-hot-toast";

const PosterContent = () => {
  const empId = sessionStorage.getItem("userId");
  const [language, setLanguage] = useState("english");
  const [singalDocData, setSinglDocData] = useState({});
  let { id } = useParams();
  useEffect(() => {
    GetDoctorById();
  }, []);

  async function GetDoctorById() {
    try {
      let response = await fetch(`${BASEURL}/getdoctor/${id}`);
      let data = await response.json();
      setSinglDocData(data[0]);
    } catch (error) {
      console.log(error);
    }
  }

  const profileImageUrl = singalDocData.imgurl || "";

  const handleSave = async (type) => {
    const toastId = toast.loading("Processing your download...");
    const poster = document.getElementById("pdiv");
    const posterClone = poster.cloneNode(true);
    const profileImageClone = posterClone.querySelector(".profile-poster1");
    const profilenameClone = posterClone.querySelector(".namediv1");
    const profileHospitalClone = posterClone.querySelector(".hospitaldiv1");

    // Modify the clone
    profileImageClone.style.width = "1195px";
    profileImageClone.style.height = "1195px";
    profileImageClone.style.position = "absolute";
    profileImageClone.style.top = "8%";
    profileImageClone.style.right = "7.3%";
    //    profileImageClone.style.top = "90.7%";
    // profileImageClone.style.right = "11%";
    profileImageClone.style.borderRadius = "50%";

    profilenameClone.style.top = "33%";
    profilenameClone.style.position = "absolute";
    profilenameClone.style.left = "59%";
    profilenameClone.style.fontSize = "90px";
    profilenameClone.style.fontFamily = "Montserrat, sans-serif";
    profilenameClone.style.textAlign = "center";
    profilenameClone.style.width = "1000px";
    profilenameClone.style.color = "#000";
    profilenameClone.style.fontWeight = "600";


    profileHospitalClone.style.position = "absolute";
    profileHospitalClone.style.top = "35.3%";
    profileHospitalClone.style.left = "59%";
    profileHospitalClone.style.fontSize = "85px";
    profileHospitalClone.style.fontFamily = "Montserrat, sans-serif";
    profileHospitalClone.style.textAlign = "center";
    profileHospitalClone.style.width = "1000px";
    profileHospitalClone.style.color = "#000";

    // Load the profile image
    const profileImageSrc = profileImageClone.src;
    const profileImage = new Image();
    profileImage.src = profileImageSrc;
    profileImage.crossOrigin = "anonymous";

    profileImage.onload = async () => {
      // Create a temporary <img> element with the background image as its source
      const bgImg = new Image();
      bgImg.src =
        language === "english" ? `/images/poster.jpg` : `/images/poster.jpg`;

      // Wait for the background image to load before generating the image
      bgImg.onload = async () => {
        // Create a temporary canvas
        const canvas = document.createElement("canvas");
        canvas.width = bgImg.width;
        canvas.height = bgImg.height;
        const ctx = canvas.getContext("2d");

        // Draw the background image onto the canvas
        ctx.drawImage(bgImg, 0, 0);

        // Draw the profile image onto the canvas
        // ctx.drawImage(profileImage, parseFloat(profileImageClone.style.left), parseFloat(profileImageClone.style.top), parseFloat(profileImageClone.style.width), parseFloat(profileImageClone.style.height));
        const x = parseFloat(1860);
        const y = parseFloat(410);
        const width = parseFloat(profileImageClone.style.width);
        const height = parseFloat(profileImageClone.style.height);
        const radius = width / 2;

        ctx.save();
        ctx.beginPath();
        ctx.arc(x + radius, y + radius, radius, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();

        ctx.drawImage(profileImage, x, y, width, height);
        ctx.restore();
        // Draw the poster content on top of the background image
        const dataUrl = await domtoimage.toPng(posterClone, {
          width: 3298,
          height: 5096,
        });

        // Get the Image data from the poster content
        const img = new Image();
        img.src = dataUrl;
        img.crossOrigin = "anonymous";
        img.onload = () => {
          // Draw the poster content on top of the background image
          ctx.drawImage(img, 0, 0);

          const randomName = `Diabetes_Day_Poster_${Math.random()
            .toString(36)
            .substring(7)}.png`;
          // Convert the canvas to a data URL and create a download link
          const imageWithBackground = canvas.toDataURL("image/png");
    
          if (type === "pdf") {
            const randomNumber = Math.floor(Math.random() * 100) + 1;
            const pdf = new jsPDF("p", "mm", "a3"); // portrait, mm units, A3 page

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            // Your image dimensions
            const imgWidth = 3298;
            const imgHeight = 5096;

            // Calculate ratio
            const ratio = Math.min(
              pageWidth / imgWidth,
              pageHeight / imgHeight
            );

            // Scale image
            const displayWidth = imgWidth * ratio;
            const displayHeight = imgHeight * ratio;

            // Center the image
            const x = (pageWidth - displayWidth) / 2;
            const y = (pageHeight - displayHeight) / 2;

            pdf.addImage(
              imageWithBackground,
              "PNG",
              x,
              y,
              displayWidth,
              displayHeight
            );
            pdf.save(`Diabetes_Day_Poster${randomNumber}.pdf`);

            toast.success("Download complete!", { id: toastId });
          } else {
            const link = document.createElement("a");
            link.href = imageWithBackground;
            link.download = randomName;
            link.click();
            toast.success("Download complete!", { id: toastId });
          }
          canvas.remove();
        };
      };
    };
  };

  return (
    <div>
      <div
        className="content-header"
        style={{ backgroundColor: "#169d9d", color: "#fff", height: "50px" }}
      >
        <p className="text-center" style={{ fontSize: "25px" }}>
          {" "}
          <Link to="/dashboard" className=" text-left">
            <button type="button" className="btn btn-primary float-left">
              <i className="fas fa-arrow-left"></i>
            </button>
          </Link>{" "}
        </p>

        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6"></div>
          </div>
        </div>
      </div>

      <section className="content mt-2">
        <div className="container-fluid">
          <div className="d-flex justify-content-end mb-3">
           
          </div>
          <div className="row">
            <div className="card bg-light ml-3">
              <div
                className="card-body pt-0 poster-image1"
                id="pdiv"
                style={{
                  backgroundImage: `url(${
                    language === "english"
                      ? "/images/poster.jpg"
                      : "/images/poster.jpg"
                  })`,
                }}
              >
                <div className="row">
                  <div className=" text-center">
                    <div className="profile-image1">
                      <img
                        src={`${BASEURL}/uploads/${profileImageUrl}`}
                        alt="Doctor Image"
                        className="profile-poster1"
                      />
                    </div>
                    <div className="namediv1 samestyle">
                      {singalDocData.name}
                    </div>
                    <div className="hospitaldiv1 samesytle">
                      {singalDocData.city}
                    </div>
                  </div>
                </div>
              </div>
              <div className="card-footer d-flex justify-content-between">
                <div className="text-center">
                  <div
                    onClick={() => {
                      handleSave();
                    }}
                    className="btn btn-sm btn-danger"
                  >
                    <i className="fas fa-download"></i> Download Image
                  </div>
                </div>
                <div className="text-center">
                  <div
                    onClick={() => {
                      handleSave("pdf");
                    }}
                    className="btn btn-sm btn-danger"
                  >
                    <i className="fas fa-download"></i> Download Pdf
                  </div>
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
