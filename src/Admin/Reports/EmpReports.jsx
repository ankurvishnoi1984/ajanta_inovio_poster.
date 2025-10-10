
import { Link, useNavigate } from "react-router-dom";
import "./EmpReports.css";
import { useEffect, useState } from "react";
import axios from "axios";
import { BASEURL } from "../../constant/constant";
import FileSaver from "file-saver";
import Navigation from "../Layout/Navigation";
import * as XLSX from "xlsx/xlsx.mjs";
import Loader from "../../utils/Loader";
import toast from "react-hot-toast";
import domtoimage from "dom-to-image";
import jsPDF from "jspdf";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import DownloadPoster from "./DownloadPoster";

const EmpReports = () => {
  const [emp, setEmp] = useState([]);
  const [emplength, setEmpLength] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totaldoctor, setTotalDoctor] = useState([]);
  const [loader, setLoader] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allExcelDoc,setAllExcelDoc] = useState([]);
  const [rawData, setRawData] = useState([])
  const [allDoctors, setAllDoctors] = useState([]);
  const [repo,setRepo] = useState("1")
   const [show,setShow]= useState(false);
  const navigate = useNavigate()

   useEffect(() => {
    GetAllDoctors();
  }, []);
    async function GetAllDoctors() {
    try {
      const response = await fetch(`${BASEURL}/getalldoctor`);
      const data = await response.json();
      setAllDoctors(data);
    } catch (error) {
      console.log(error);
    }
  }
  const handleOpenModal = (action, crid) => {

  setShow(true);
};
   const handleCloseModal = () => {
  setShow(false);
 
};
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

  const handleSearchChange = event => {
    setSearchQuery(event.target.value);
    setCurrentPage(1)
  };
  
  const handelNext = () => {
    if ((currentPage * entriesPerPage) < emplength) {
      setCurrentPage(prev => prev + 1);
    }
  };
  const handelPrevious = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };
  useEffect(() => {
    getAllEmp(currentPage);
  }, [currentPage,searchQuery]);

  useEffect(() => {
    getAllEmp1();
    getPosterData();
  }, []);
  async function getAllEmp(page) {
    try {
      setLoader(true)
      // let res = await axios.get(`${BASEURL}/getEmpDoc?page=${page}&limit=20`);
      // setEmp(res.data);
      let res = await axios.get(`${BASEURL}/getEmpDoctor/${repo}?page=${page}&limit=20&searchName=${searchQuery}`);
      console.log("data",res.data.paginatedData);
      
      setEmp(res.data.paginatedData);
      //setPagLength(res.data.totalResults)
    } catch (error) {
      console.log(error);
    }
    finally{
      setLoader(false)
    }
  }
  async function getAllEmp1() {
    try {
      let res = await axios.get(`${BASEURL}/getAllEmp`);
      console.log("data",res.data.length);
      
      setEmpLength(res.data.length);
    } catch (error) {
      console.log(error);
    }
  }

  async function getPosterData() {
    try {
      let res = await axios.get(`${BASEURL}/getPoster`);
      setEmployeeData(res.data.transformedResult);
    } catch (error) {
      console.log(error);
    }
  }
  useEffect(()=>{
    getTotalDoc()
    getExcelDoc()
    getRawData()
  },[])
  
  async function getTotalDoc(){
    try {
       let res = await axios.get(`${BASEURL}/doc-data`);
       setTotalDoctor(res.data)
    } catch (error) {
      console.log(error)
    }
  }

    async function getRawData(){
    try {
       let res = await axios.get(`${BASEURL}/getRawData`);
       setRawData(res.data)
       console.log("raw data",res.data);
       
    } catch (error) {
      console.log(error)
    }
  }

  async function getExcelDoc(){
    try {
      const response = await axios.get(`${BASEURL}/getAllExcelDoc`);
      //console.log("all exvel doc",response)
       setAllExcelDoc(response.data)
    } catch (error) {
      console.log(error)
    }
  }




  const entriesPerPage = 20;
  const startingEntry = (currentPage - 1) * entriesPerPage + 1;
  //const endingEntry = 20;
  console.log("emplength",emplength)
  const endingEntry = Math.min(startingEntry + entriesPerPage - 1, emplength);
  
   const handelDocReport = async(empcode)=>{
    try {
      const response = await fetch(`${BASEURL}/getExcelDoc/${empcode}`);
      
      const data = await response.json();
      console.log("dowanload report responce",data);
      // Replace with your API URL
  
      if (response.ok) {
        const headers = [
          "Employee Code",
          "Employee Name",
          "Doctor Name",
          "Speciliaty",
          "Clinic Address",
          "Created Date"
         
        ];
    
    
        // Map the data to match the custom column headers
        const mappedData = data?.map((item) => ({
          "Employee Code":item.EmpCode,
          "Employee Name":item.EmployeeName,
          "Doctor Name":item.name,
          "Speciliaty":item.speciliaty,
          "Clinic Address":item.city,
          "Created Date" : item.camp_date
        }));
    
        const ws = XLSX.utils.json_to_sheet(mappedData, { header: headers });
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Data");
        const rn = Math.floor(Math.random()*1000)+1;
        XLSX.writeFile(wb, `EmployeeWiseDoctorData_${rn}.xlsx`);
      } else {
        console.error('API call failed:', response.statusText);
      }
    } catch (error) {
      console.error('An error occurred:', error);
    }
   }


   const handelAllExcelDoc = async()=>{

    
    try {
      
        const headers = [
          "Employee Name",
          "Doctor Name",
          "City",
          "Created Date"
         
        ];
    

    
        // Map the data to match the custom column headers
        const mappedData = allExcelDoc?.map((item) => ({
          "Employee Name":item.EmployeeName,
          "Doctor Name":item.name,
          "City":item.city,
          "Created Date" : item.camp_date
        }));
        
        const ws = XLSX.utils.json_to_sheet(mappedData, { header: headers });
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Data");
        const rn = Math.floor(Math.random()*1000)+1;
        XLSX.writeFile(wb, `AllEmployeeWiseDoctorData_${rn}.xlsx`);
      
    } catch (error) {
      console.error('An error occurred:', error);
    }
   }

    const handelAllRawReport = async()=>{

    
    try {
      
        const headers = [
          "Employee Name",
          "Email",
         "Designation",
         "HQ",
          "Doctor Count"
        ];
    
    
        // Map the data to match the custom column headers
        const mappedData = rawData?.map((item) => ({
        
          "Employee Name":item.EmployeeName,
            "Email":item.email,
          "Designation":item.Designation,
         "HQ":item.hq,
          "Doctor Count":item.doctorCount
        }));
    
        const ws = XLSX.utils.json_to_sheet(mappedData, { header: headers });
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Data");
        const rn = Math.floor(Math.random()*1000)+1;
        XLSX.writeFile(wb, `AllEmployee_DoctorCount_${rn}.xlsx`);
      
    } catch (error) {
      console.error('An error occurred:', error);
    }
   }
   
  const handelLogOut = ()=>{
    
   
    sessionStorage.removeItem("IsAdminLoggedIn");
    navigate("/adminLogin");
  
 }
 
  

  return (
    <div className="page-container">
      <div className="page-sidebar">
        {/* X-NAVIGATION */}
        <Navigation/>
        {/* END X-NAVIGATION */}
        
      </div>
       
      {/* PAGE CONTENT */}
      <div className="page-content">
        {/* START X-NAVIGATION VERTICAL */}
        <ul className="x-navigation x-navigation-horizontal x-navigation-panel">
          <li className="xn-icon-button pull-right dropdown">
            <a href="#" data-toggle="dropdown">
              <span className="fa fa-user"></span>
            </a>
            <div className="dropdown-menu dropdown-menu-lg dropdown-menu-right">
              <a className="dropdown-item">
                <div className="media">
                  <img
                    src="/images/avatar5.png"
                    alt="User Avatar"
                    className="img-size-50 mr-3 img-circle"
                  />
                  <div className="media-body">
                    <h3 className="dropdown-item-title">Welcome Admin</h3>
                    <p className="text-sm"></p>
                    {/* <p className="text-sm text-muted">
                        <i className="far fa-clock mr-1"></i> 4 Hours Ago
                      </p> */}
                  </div>
                </div>

                <div className="dropdown-divider"></div>

                <div onClick={handelLogOut} className="dropdown-item">
                  <i className="fas fa-sign-out-alt mr-3"></i>Logout
                </div>
              </a>
            </div>
          </li>
        </ul>
        

        {/* <div className="page-title">
          <h2> All users</h2>
        </div> */}

        {/* PAGE CONTENT WRAPPER */}
        <div className="page-content-wrap mt-2">
         <DownloadPoster
           show={show}
    handelCloseModal={handleCloseModal}
        />
          <div className="row">
            <div className="col-md-12">
             
              {/* <div className="">
               
                <button
                  className="btn btn-success btn-block mb-5 createuser float-right"
                  onClick={handelDownloadZip}
                >
                  Download Zip
                </button>
              </div> */}
              <div className="col-md-5"></div>
              <div className="col-md-3 "></div>

              

              {/* START DEFAULT DATATABLE */}
              <div className="panel panel-default">
                <div className="row treg">
                  <div className="col-md-4 col20">
                    <div className="bgc bgc_4">
                      <span>Total Employees</span>
                      <h2 className="h2cus">
                        {" "}
                        {emplength && (
                          <span id="totalreg">{emplength}</span>
                        )}{" "}
                      </h2>
                    </div>
                  </div>
                  <div className="col-md-4 col20">
                    <div className="bgc bgc_2">
                      <span>Total Doctor</span>
                      <h2 className="h2cus">
                        {" "}
                        {totaldoctor && <span id="totalreg">{totaldoctor.length}</span>}{' '}

                      </h2>
                    </div>
                  </div>

                  <div className="col-md-4 col20">
                    <div className="bgc bgc_5">
                      <span>
                        Total Poster Generated <span id="seldatespan"></span>{" "}
                      </span>
                      <h2 className="h2cus">
                        {" "}
                        {/* {posterlen && <span id="totalreg">{posterlen}</span>}{' '} */}
                        {totaldoctor && <span id="totalreg">{totaldoctor.length}</span>}{' '}
                        
                      </h2>
                    </div>
                  </div>
                </div>
                <div className="search-right input-group mb-2 mt-2 d-flex justify-content-between align-items-center px-3">
                 <div className="fis-div">
                 <input className="form-control mr-sm-2 rounded-lg bdi"
                 type="text"
                 placeholder="Search By Employee Name..."
                 value={searchQuery}
                 onChange={handleSearchChange}
                 
                 />
                 </div>
                <div>
                  <div className="d-flex">
                      <button
                  className="btn btn-primary ml-2"
              onClick={() => {
  handleOpenModal(); }}
                >
                Download All posters PDFs (ZIP)
                </button>
                   {/* <button
              className="btn btn-success"
              onClick={handleDownloadAllPdfs}
            >
              <i className="fas fa-file-archive"></i> Download All PDFs (ZIP)
            </button> */}
                    <button
                  className="btn btn-primary ml-2"
                   onClick={handelAllRawReport}
                >
                  Raw Report
                </button>
                <button
                  className="btn btn-primary ml-2"
                   onClick={handelAllExcelDoc}
                >
                  Download Report
                </button>
                  </div>
                
                </div>
              </div>
                <div className="panel-body " style={{overflowX:"auto"}}>
                  <table className="table datatable">
                    <thead>
                      <tr>
                        {/* <th>Employee Code</th> */}
                        <th>Employee Name</th>
                        <th>Email</th>
                      
                        <th>Designation</th>
                        <th>HQ</th>
                        <th>Doctor Created</th>
                        {/* <th>Report</th> */}
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {emp &&
                        emp.map((employee) => {
                          return (
                            <tr key={employee.empid}>
                              {/* <td>{employee.empcode}</td> */}
                              <td>{employee.name}</td>
                              <td>{employee.email}</td>
                              
                              <td>{employee.desi}</td>
                              <td>{employee.hq}</td>
                              <td>{employee.doccount}</td>
                              {/* <td><div onClick={()=>handelDocReport(employee.empcode)} title="Download Doctor Data" className="fa fa-download pointer-cursor"></div></td> */}
                              <td>
                                {" "}
                                <Link to={`/viewdoc/${employee.empcode}`}>
                                  {" "}
                                  <button
                                    type="button"
                                    className="btn btn-info active"
                                    title="View Doctors"
                                  >
                                    <span className="fa fa-eye"></span>
                                  </button>
                                </Link>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "0px 10px",
                    }}
                  >
                    <div>
                      {" "}
                      Showing {startingEntry} to {endingEntry} of {emplength}{" "}
                      entries
                    </div>
                    <div className="resdiv">
                      <button className="pag-but" onClick={handelPrevious}>
                        Previous
                      </button>
                      <button className="pag-but pag-but-bg">
                        {currentPage}
                      </button>
                      <button className="pag-but" onClick={handelNext}>
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              {/* END DEFAULT DATATABLE */}
            </div>
          </div>
        </div>
        {/* PAGE CONTENT WRAPPER */}
      </div>
      {/* END PAGE CONTENT */}
    </div>
  );
};

export default EmpReports;
