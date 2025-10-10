
import { useNavigate } from "react-router-dom";
import "./Reports.css";
import { useEffect, useState } from "react";
import axios from "axios";
import { BASEURL } from "../../constant/constant";
import * as XLSX from "xlsx/xlsx.mjs";
import Navigation from "../Layout/Navigation";
import Loader from "../../utils/Loader";
const Reports = () => {
  const [emp, setEmp] = useState([]);
  const [emp1, setEmp1] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [loader, setLoader] = useState(false);
  

  const [sm, setSm] = useState("");
  const [getzm ,setGetzm] = useState([])
  const [zm, setZm] = useState("");
  const [getrm ,setGetrm] = useState([])
  const [rm, setRm] = useState("");
  const [getbm ,setGetbm] = useState([])
  const [bm, setBm] = useState("");
  const [getdm ,setGetdm] = useState([])
  const [dm, setDm] = useState("");
  const [getem ,setGetem] = useState([])
  const [repo,setRepo] = useState("1");
  const [searchQuery, setSearchQuery] = useState('');
  
  
  const [paglength, setPagLength] = useState(0)
  const navigate = useNavigate()

  

  const handleSearchChange = event => {
    setSearchQuery(event.target.value);
    setCurrentPage(1)
  };
  const handelNext = () => {
    if ((currentPage * entriesPerPage) < paglength) {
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
  }, [currentPage,repo,searchQuery]);


  async function getAllEmp(page) {
    try {
      setLoader(true)
      let res = await axios.get(`${BASEURL}/getEmpDoctor/${repo}?page=${page}&limit=20&searchName=${searchQuery}`);
      
     console.log("data:",res.data.paginatedData);
    
      setEmp(res.data.paginatedData);
      setPagLength(res.data.totalResults)
    } catch (error) {
      console.log(error);
    }
    finally{
      setLoader(false);
    }
  }
  

  async function getAllEmpforexcel() {
    try {
      
      let res = await axios.get(`${BASEURL}/getEmpDoctor/${repo}?limit=500`);
      
     //console.log("excelllllllllllllllllllllll",res.data)
      setEmp1(res.data.paginatedData);
      //setPagLength(res.data.totalResults)
    } catch (error) {
      console.log(error);
    }
    
  }


  useEffect(()=>{
    getAllEmpforexcel(); 

  },[])





  const entriesPerPage = 20;
  const startingEntry = (currentPage - 1) * entriesPerPage + 1;
  //const endingEntry = 20;
 
  const endingEntry = Math.min(startingEntry + entriesPerPage - 1, paglength);
  
  
 
  const hadelReportDownload = ()=>{
    const headers = [
      "Employee Name",
      "Designation",
      "Hq",
      "Zone",
      "Region",
      "Doctor Created"
    ];
     let mappedData;
    // Map the data to match the custom column headers
    if(repo!=  "1" || searchQuery){

       mappedData = emp.map((item) => ({
        "Employee Name":item.name,
        "Designation":item.desi,
        "Hq": item.hq,
        "Zone": item.zone,
        "Region":item.region,
        "Doctor Created":item.doccount
      }));
    }
    else{
      mappedData = emp1.map((item) => ({

        "Employee Name":item.name,
        "Designation":item.desi,
        "Hq": item.hq,
        "Zone": item.zone,
        "Region":item.region,
        "Doctor Created":item.doccount
      }));
    }

    const ws = XLSX.utils.json_to_sheet(mappedData, { header: headers });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, "EmployeeDoctorCountData.xlsx");
   }

  
   
   const handelDocReport = async(empcode)=>{
    try {
      const response = await fetch(`${BASEURL}/getExcelDoc/${empcode}`); // Replace with your API URL
  
      if (response.ok) {
        // Get the filename from the "Content-Disposition" header
        const contentDisposition = response.headers.get('Content-Disposition');
        const filename = contentDisposition
          ? contentDisposition.split('filename=')[1]
          : 'exported_employee_data.csv';
  
        // Trigger the browser to download the CSV file
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        console.error('API call failed:', response.statusText);
      }
    } catch (error) {
      console.error('An error occurred:', error);
    }
   }
   


  async function getAllZm(sm) {
    try {
      let res = await axios.get(`${BASEURL}/getZonal/${sm}`);
      
      setGetzm(res.data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(()=>{
     if(sm){
      getAllZm(sm)
     }
  },[sm])

  async function getAllRm(zm) {
    try {
      let res = await axios.get(`${BASEURL}/getRegional/${zm}`);
      setGetrm(res.data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(()=>{
     if(zm){
      getAllRm(zm)
     }
  },[zm])


  async function getAllBm(rm) {
    try {
      let res = await axios.get(`${BASEURL}/getBusiness/${rm}`);
     
      setGetbm(res.data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(()=>{
     if(rm){
      getAllBm(rm)
     }
  },[rm])

  async function getAllDm(bm) {
    try {
      let res = await axios.get(`${BASEURL}/getBusiness/${bm}`);
     
      setGetdm(res.data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(()=>{
     if(bm){
      getAllDm(bm)
     }
  },[bm])


  async function getAllEm(dm) {
    try {
      let res = await axios.get(`${BASEURL}/getBusiness/${dm}`);
     
      setGetem(res.data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(()=>{
     if(dm){
      getAllEm(dm)
     }
  },[dm])



  const handelLogOut = ()=>{
    
   
    sessionStorage.removeItem("IsAdminLoggedIn");
    navigate("/adminLogin");
  
 }
  

  return  (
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
        

        <div className="page-title">
          <h2>Summary Report</h2>
        </div>

        {/* PAGE CONTENT WRAPPER */}
        <div className="page-content-wrap">
          <div className="row">
            <div className="col-md-12">
              <div className="">
                
                <select
                  name=""
                  id=""
                  className="filterselect"
                  
                  onChange={(e)=> {
                    setSm(e.target.value)
                    if(e.target.value){
                      setRepo(e.target.value);
                    }
                    else{
                      setRepo("1")
                    }
                  }}
                  value={sm}
                >
                  <option value="">Top Line</option>
                  <option value={"LE79116"}>PRETHWIRAJ GHOSH (SALES HEAD)</option>
                  {/* <option value={"LE45714"}>L.SASI KUMAR (SALES MANAGER)</option>
                  <option value={"LE10407"}>G.GOPALAKRISHNAN (SALES MANAGER)</option>
                  <option value={"LE176620"}>SANDEEP KUMAR GHOSH (SALES MANAGER)</option>
                  <option value={"LE10407"}>G.GOPALAKRISHNAN (SALES MANAGER)</option>
                  <option value={"LE176620"}>SANDEEP KUMAR GHOSH (SALES MANAGER)</option> */}
                </select>
               
              </div>
              <div className="">
                <select
                  name=""
                  id=""
                  className="filterselect"
                  
                  onChange={(e)=>{
                    setZm(e.target.value)
                    if(e.target.value){
                      setRepo(e.target.value);
                    }
                    else{
                      setRepo(sm)
                    }
                  }}
                  value={zm}
                > 
                 {sm === "" ? ( <option value="">Reporting 1</option>):(<><option value="">Reporting 1</option>
                 
                  { getzm && getzm.map((zmdata)=>(
                    <option key={zmdata.EmpCode} value={zmdata.EmpCode}>{zmdata.EmployeeName}</option>
                  ))}
                 </>
                  
                 )}
                </select>
                
              </div>
              <div className="">
                <select
                  name=""
                  id=""
                  className="filterselect"
                  
                  onChange={(e)=> {
                    setRm(e.target.value)
                    if(e.target.value){
                      setRepo(e.target.value);
                    }
                    else{
                      setRepo(zm)
                    }
                  }}
                  value={rm}
                >
                  {sm==="" ||zm==="" ? (<option value="">Reporting 2</option>):<>
                  <option value="">Reporting 2</option>
                  {getrm && getrm.map((rmdata)=>(
                    <option key={rmdata.EmpCode} value={rmdata.EmpCode}>{rmdata.EmployeeName}</option>
                  ))}
                  
                  </>}
                </select>
              </div>
              <div className="">
                <select
                  name=""
                  id=""
                  className="filterselect"
                  
                  onChange={(e)=> {
                    setBm(e.target.value)
                    if(e.target.value){
                      setRepo(e.target.value);
                    }
                    else{
                      setRepo(rm)
                    }
                  }}
                  value={bm}
                > 
                  {sm==="" ||zm==="" || rm==="" ? (<option value="">Reporting 3</option>) : <>
                  <option value="">Reporting 3</option>
                  {getbm && getbm.map((bmdata)=>(
                    <option key={bmdata.EmpCode} value={bmdata.EmpCode}>{bmdata.EmployeeName}</option>
                  ))}
                  </> }
                </select>
                <select
                  name=""
                  id=""
                  className="filterselect"
                  
                  onChange={(e)=> {
                    setDm(e.target.value)
                    if(e.target.value){
                      setRepo(e.target.value);
                    }
                    else{
                      setRepo(rm)
                    }
                  }}
                  value={dm}
                > 
                  {sm==="" ||zm==="" || rm==="" || bm ==="" ? (<option value="">Reporting 4</option>) : <>
                  <option value="">Reporting 4</option>
                  {getdm && getdm.map((dmdata)=>(
                    <option key={dmdata.EmpCode} value={dmdata.EmpCode}>{dmdata.EmployeeName}</option>
                  ))}
                  </> }
                </select>



                {/* ///////// */}

                <select
                  name=""
                  id=""
                  className="filterselect"
                  
                  // onChange={(e)=> {
                    
                  //   if(e.target.value){
                  //     setRepo(e.target.value);
                  //   }
                  //   else{
                  //     setRepo(rm)
                  //   }
                  // }}
                > 
                  {sm==="" ||zm==="" || rm==="" || bm ==="" ? (<option value="">Reporting 5</option>) : <>
                  <option value="">Reporting 5</option>
                  {getem && getem.map((emdata)=>(
                    <option key={emdata.EmpCode} value={emdata.EmpCode}>{emdata.EmployeeName}</option>
                  ))}
                  </> }
                </select>
                <button
                  className="btn btn-success btn-block mb-5 createuser float-right"
                  onClick={()=>hadelReportDownload(repo)}
                >
                  Download Report
                </button>
              </div>

              
              <div className="col-md-5"></div>
              <div className="col-md-3 "></div>
              <div className="search-right input-group mb-2 fis-div">
               <input className="form-control mr-sm-2 rounded-lg "
                 type="text"
                 placeholder="Search By Employee Name..."
                 value={searchQuery}
                 onChange={handleSearchChange}
                 />
              </div>

              {/* START DEFAULT DATATABLE */}
              <div className="panel panel-default">
                <div className="panel-body" style={{overflowX:"auto"}}>
                  <table className="table datatable">
                    <thead>
                      <tr>
                
                        <th>Employee Name</th>
                        <th>HQ</th>
                        <th>Designation</th>
                        <th>Region</th>
                        <th>State</th>
                        <th>Zone</th>
                        <th>Doctor Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {emp &&
                        emp.map((employee) => {
                          return (
                            <tr key={employee.empid}>
                           <td>{employee.empcode}</td>
                              <td>{employee.name}</td>
                              <td>{employee.hq}</td>
                              <td>{employee.desi}</td>
                              <td>{employee.region}</td>
                      
                              <td>{employee.zone}</td>
                              <td>{employee.doccount}</td>
                              {/* <td><div onClick={()=>handelDocReport(employee.empcode)} className="fa fa-download pointer-cursor"></div></td> */}
                              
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
                      Showing {startingEntry} to {endingEntry} of {paglength}{" "}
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

export default Reports;
